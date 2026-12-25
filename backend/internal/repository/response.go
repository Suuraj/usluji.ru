package repository

import (
	"context"
	"errors"
	"usluji/internal/api"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

type ResponseRepository interface {
	CreateApply(ctx context.Context, orderID, userID string) error
	CreateOffer(ctx context.Context, fromUserID, toUserID, orderID string) error
	UpdateStatus(ctx context.Context, responseID, userID string, status api.UpdateResponseStatusRequestStatus) error
	DeleteResponse(ctx context.Context, responseID, userID string) error
	ActivityCounts(ctx context.Context, userID string) (api.ActivityCounts, error)
	ListMyResponses(ctx context.Context, userID string, kind api.ResponseType, page *int) ([]api.Response, error)
	ListSentOffers(ctx context.Context, userID string, page int) ([]api.Response, error)
	ListOrderResponses(ctx context.Context, ownerID, orderID string) ([]api.Response, error)
}

type PostgresResponseRepository struct {
	db *pgxpool.Pool
}

func NewPostgresResponseRepository(db *pgxpool.Pool) *PostgresResponseRepository {
	return &PostgresResponseRepository{db: db}
}

func (r *PostgresResponseRepository) CreateApply(ctx context.Context, orderID, userID string) error {
	const query = `
		INSERT INTO responses (order_id, user_id, type)
		SELECT id, $2, 'apply' FROM orders WHERE id = $1 AND user_id <> $2`
	return r.insert(ctx, query, orderID, userID)
}

func (r *PostgresResponseRepository) CreateOffer(ctx context.Context, fromUserID, toUserID, orderID string) error {
	const query = `
		INSERT INTO responses (order_id, user_id, type)
		SELECT id, $2, 'offer' FROM orders WHERE user_id = $1 AND user_id <> $2 AND id = $3`
	return r.insert(ctx, query, fromUserID, toUserID, orderID)
}

func (r *PostgresResponseRepository) insert(ctx context.Context, query string, args ...any) error {
	tag, err := r.db.Exec(ctx, query, args...)
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		switch pgErr.Code {
		case "23505":
			return ErrDuplicateResponse
		case "23503":
			return ErrNotFound
		}
	}
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrForbidden
	}
	return nil
}

func (r *PostgresResponseRepository) UpdateStatus(ctx context.Context, responseID, userID string, status api.UpdateResponseStatusRequestStatus) error {
	const query = `
		UPDATE responses r
		SET status = $1
		FROM orders o
		WHERE r.id = $2 AND r.order_id = o.id AND r.status = 'pending'
			AND ((r.type = 'offer' AND r.user_id = $3)
				OR (r.type = 'apply' AND o.user_id = $3))`
	return r.change(ctx, query, status, responseID, userID)
}

func (r *PostgresResponseRepository) DeleteResponse(ctx context.Context, responseID, userID string) error {
	const query = `
		DELETE FROM responses r
		USING orders o
		WHERE r.id = $1 AND r.order_id = o.id AND r.status <> 'accepted'
			AND ((r.type = 'apply' AND r.user_id = $2)
				OR (r.type = 'offer' AND o.user_id = $2))`
	return r.change(ctx, query, responseID, userID)
}

func (r *PostgresResponseRepository) change(ctx context.Context, query string, args ...any) error {
	tag, err := r.db.Exec(ctx, query, args...)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *PostgresResponseRepository) ActivityCounts(ctx context.Context, userID string) (api.ActivityCounts, error) {
	const query = `
		SELECT
			(SELECT count(*) FROM orders WHERE user_id = $1),
			(SELECT count(*) FROM responses WHERE user_id = $1 AND type = 'apply'),
			(SELECT count(*) FROM responses WHERE user_id = $1 AND type = 'offer'),
			(SELECT count(*) FROM orders o JOIN responses r ON r.order_id = o.id
				WHERE o.user_id = $1 AND r.type = 'offer')`
	var counts api.ActivityCounts
	err := r.db.QueryRow(ctx, query, userID).Scan(&counts.Orders, &counts.Responses, &counts.Offers, &counts.Sent)
	return counts, err
}

const responseQuery = `
	SELECT r.id, r.order_id, o.title, u.id, u.name, u.rating, u.photo_url,
		CASE WHEN r.status = 'accepted' THEN u.tg_username END,
		r.type, r.status, r.created_at
	FROM responses r
	JOIN orders o ON o.id = r.order_id`

const responsePage = `
	ORDER BY r.created_at DESC, r.id
	LIMIT $2 OFFSET $3`

const pageSize = 20

func (r *PostgresResponseRepository) ListMyResponses(ctx context.Context, userID string, kind api.ResponseType, page *int) ([]api.Response, error) {
	const query = responseQuery + `
		JOIN users u ON u.id = o.user_id
		WHERE r.user_id = $1 AND r.type = $4` + responsePage
	var limit *int
	offset := 0
	if page != nil {
		limit = new(pageSize)
		offset = (*page - 1) * pageSize
	}
	return r.fetchResponses(ctx, query, userID, limit, offset, kind)
}

func (r *PostgresResponseRepository) ListSentOffers(ctx context.Context, userID string, page int) ([]api.Response, error) {
	const query = responseQuery + `
		JOIN users u ON u.id = r.user_id
		WHERE o.user_id = $1 AND r.type = 'offer'` + responsePage
	return r.fetchResponses(ctx, query, userID, pageSize, (page-1)*pageSize)
}

func (r *PostgresResponseRepository) ListOrderResponses(ctx context.Context, ownerID, orderID string) ([]api.Response, error) {
	const query = responseQuery + `
		JOIN users u ON u.id = r.user_id
		WHERE o.user_id = $1 AND r.order_id = $2 AND r.type = 'apply'
		ORDER BY r.created_at DESC, r.id`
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
			&resp.UserRating, &resp.PhotoUrl, &resp.TgUsername, &resp.Type, &resp.Status, &resp.CreatedAt,
		); err != nil {
			return nil, err
		}
		responses = append(responses, resp)
	}
	return responses, rows.Err()
}
