package repository

import (
	"context"
	"usluji/internal/api"

	"github.com/jackc/pgx/v5/pgxpool"
)

type ResponseRepository interface {
	CreateResponse(ctx context.Context, orderID, userID, responseType string) error
	UpdateStatus(ctx context.Context, responseID, ownerID string, status api.UpdateResponseStatusRequestStatus) error
	DeleteResponse(ctx context.Context, responseID, userID string) error
	ListMyOffers(ctx context.Context, userID string) ([]api.Response, error)
	ListMyResponses(ctx context.Context, userID string) ([]api.Response, error)
	ListOrderResponses(ctx context.Context, ownerID, orderID string) ([]api.Response, error)
}

type PostgresResponseRepository struct {
	db *pgxpool.Pool
}

func NewPostgresResponseRepository(db *pgxpool.Pool) *PostgresResponseRepository {
	return &PostgresResponseRepository{db: db}
}

func (r *PostgresResponseRepository) CreateResponse(ctx context.Context, orderID, userID, responseType string) error {
	const query = `
		INSERT INTO responses (order_id, user_id, type)
		VALUES ($1, $2, $3)
		ON CONFLICT (order_id, user_id) DO NOTHING`

	_, err := r.db.Exec(ctx, query, orderID, userID, responseType)
	return err
}

func (r *PostgresResponseRepository) UpdateStatus(ctx context.Context, responseID, userID string, status api.UpdateResponseStatusRequestStatus) error {
	const query = `
		UPDATE responses r
		SET status = $1
		FROM orders o
		WHERE r.id = $2 AND (r.type = 'offer' AND r.user_id = $3
		OR r.order_id = o.id AND r.type = 'apply' AND o.user_id = $3)`

	tag, err := r.db.Exec(ctx, query, status, responseID, userID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *PostgresResponseRepository) DeleteResponse(ctx context.Context, responseID, userID string) error {
	const query = `
		DELETE FROM responses r
		USING orders o
		WHERE r.id = $1 AND r.status != 'accepted'
		AND (r.type = 'apply' AND r.user_id = $2
		OR r.order_id = o.id AND r.type = 'offer' AND o.user_id = $2)`

	tag, err := r.db.Exec(ctx, query, responseID, userID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *PostgresResponseRepository) ListMyOffers(ctx context.Context, userID string) ([]api.Response, error) {
	const query = `
		SELECT
			r.id, r.order_id, o.title, o.user_id, u.name, u.rating, u.photo_url,
			CASE WHEN r.status = 'accepted' THEN u.tg_username END,
			r.status, r.created_at
		FROM responses r
		JOIN orders o ON r.order_id = o.id
		JOIN users u ON o.user_id = u.id
		WHERE r.user_id = $1 AND r.type = 'offer'
		ORDER BY r.created_at DESC`

	return r.fetchResponses(ctx, query, userID)
}

func (r *PostgresResponseRepository) ListMyResponses(ctx context.Context, userID string) ([]api.Response, error) {
	const query = `
		SELECT
			r.id, r.order_id, o.title, o.user_id, u.name, u.rating, u.photo_url,
			CASE WHEN r.status = 'accepted' THEN u.tg_username END,
			r.status, r.created_at
		FROM responses r
		JOIN orders o ON r.order_id = o.id
		JOIN users u ON o.user_id = u.id
		WHERE r.user_id = $1 AND r.type = 'apply'
		ORDER BY r.created_at DESC`

	return r.fetchResponses(ctx, query, userID)
}

func (r *PostgresResponseRepository) ListOrderResponses(ctx context.Context, ownerID, orderID string) ([]api.Response, error) {
	const query = `
		SELECT
			r.id, r.order_id, o.title, r.user_id, u.name, u.rating, u.photo_url,
			u.tg_username, r.status, r.created_at
		FROM responses r
		JOIN orders o ON r.order_id = o.id
		JOIN users u ON r.user_id = u.id
		WHERE o.user_id = $1 AND r.order_id = $2 AND r.type = 'apply'
		ORDER BY r.created_at DESC`

	return r.fetchResponses(ctx, query, ownerID, orderID)
}

func (r *PostgresResponseRepository) fetchResponses(ctx context.Context, query string, args ...any) ([]api.Response, error) {
	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	responses := make([]api.Response, 0)
	for rows.Next() {
		var resp api.Response
		if err := rows.Scan(
			&resp.Id, &resp.OrderId, &resp.OrderTitle, &resp.UserId, &resp.UserName,
			&resp.UserRating, &resp.PhotoUrl, &resp.TgUsername, &resp.Status, &resp.CreatedAt,
		); err != nil {
			return nil, err
		}
		responses = append(responses, resp)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return responses, nil
}
