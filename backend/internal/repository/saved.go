package repository

import (
	"context"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type SavedOrders struct{ db *pgxpool.Pool }

func NewSavedOrders(db *pgxpool.Pool) *SavedOrders { return &SavedOrders{db: db} }

func (s *SavedOrders) List(ctx context.Context, user string) ([]uuid.UUID, error) {
	rows, err := s.db.Query(ctx, `SELECT order_id FROM saved_orders WHERE user_id=$1 ORDER BY saved_at DESC,order_id`, user)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowTo[uuid.UUID])
}

func (s *SavedOrders) Add(ctx context.Context, user string, ids []uuid.UUID) ([]uuid.UUID, error) {
	rows, err := s.db.Query(ctx, `
 WITH requested AS (
    SELECT o.id, min(pos) AS position
    FROM unnest($2::uuid[]) WITH ORDINALITY AS input(id,pos)
    JOIN orders o ON o.id=input.id
    GROUP BY o.id
 ), added AS (
    INSERT INTO saved_orders(user_id,order_id)
    SELECT $1,id FROM requested ORDER BY position DESC
    ON CONFLICT DO NOTHING
 )
 SELECT id FROM requested ORDER BY position`, user, ids)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowTo[uuid.UUID])
}

func (s *SavedOrders) Remove(ctx context.Context, user string, id uuid.UUID) error {
	_, err := s.db.Exec(ctx, "DELETE FROM saved_orders WHERE user_id=$1 AND order_id=$2", user, id)
	return err
}
