package repository

import (
	"context"
	"errors"
	"usluji/internal/api"
	"usluji/internal/catalog"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type OrderRepository interface {
	LookupOrders(ctx context.Context, ids []uuid.UUID) ([]api.Order, error)
	CreateOrder(ctx context.Context, userID string, req api.OrderInput) (string, error)
	UpdateOrder(ctx context.Context, userID, orderID string, req api.OrderInput) error
	GetOrderByID(ctx context.Context, viewerID, orderID string) (api.Order, error)
	ListOrders(ctx context.Context, lat, lng, radius float64, filters catalog.Filters, limit, offset int) ([]api.Order, error)
	ListOrdersByUserID(ctx context.Context, userID string, limit, offset int) ([]api.Order, error)
}

type PostgresOrderRepository struct {
	db *pgxpool.Pool
}

func NewPostgresOrderRepository(db *pgxpool.Pool) *PostgresOrderRepository {
	return &PostgresOrderRepository{db: db}
}

const orderLocation = "ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography"

func (r *PostgresOrderRepository) CreateOrder(ctx context.Context, userID string, req api.OrderInput) (string, error) {
	const query = `
		INSERT INTO orders (user_id, title, description, price, address, location)
		VALUES ($1, $2, $3, $4, $5, ` + orderLocation + `)
		RETURNING id`

	var orderID string
	err := r.db.QueryRow(ctx, query, userID, req.Title, req.Description, req.Price, req.Address, req.Lng, req.Lat).Scan(&orderID)
	if err != nil {
		return "", err
	}
	return orderID, nil
}

func (r *PostgresOrderRepository) UpdateOrder(ctx context.Context, userID, orderID string, req api.OrderInput) error {
	const query = `
		UPDATE orders
		SET title = $2, description = $3, price = $4, address = $5, location = ` + orderLocation + `
		WHERE id = $8 AND user_id = $1`

	tag, err := r.db.Exec(ctx, query, userID, req.Title, req.Description, req.Price, req.Address, req.Lng, req.Lat, orderID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

func (r *PostgresOrderRepository) GetOrderByID(ctx context.Context, viewerID, orderID string) (api.Order, error) {
	const query = `
		SELECT
			o.id, o.user_id, u.name, u.rating, u.photo_url, o.title, o.description, o.price, o.address,
			ST_Y(o.location::geometry), ST_X(o.location::geometry), o.created_at,
			CASE WHEN o.user_id = $1 OR r.status = 'accepted' THEN u.tg_username END,
			CASE WHEN r.id IS NOT NULL THEN json_build_object('id', r.id, 'type', r.type, 'status', r.status) END
		FROM orders o
		JOIN users u ON o.user_id = u.id
		LEFT JOIN responses r ON r.order_id = o.id AND r.user_id = $1
		WHERE o.id = $2`

	var o api.Order
	var lat, lng *float64
	var viewer *string
	if viewerID != "" {
		viewer = &viewerID
	}
	err := r.db.QueryRow(ctx, query, viewer, orderID).Scan(
		&o.Id, &o.UserId, &o.UserName, &o.UserRating, &o.PhotoUrl, &o.Title, &o.Description, &o.Price, &o.Address,
		&lat, &lng, &o.CreatedAt, &o.TgUsername, &o.MyResponse,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return api.Order{}, ErrNotFound
		}
		return api.Order{}, err
	}

	if lat != nil && lng != nil {
		o.Location = &api.GeoPoint{Lat: lat, Lng: lng}
	}

	return o, nil
}

func (r *PostgresOrderRepository) ListOrders(ctx context.Context, lat, lng, radius float64, filters catalog.Filters, limit, offset int) ([]api.Order, error) {
	const ordering = `
		ORDER BY CASE WHEN $10::text = 'distance' THEN ST_Distance(o.location, ST_MakePoint($1, $2)::geography) END NULLS LAST,
			CASE WHEN $10 = 'price_asc' THEN o.price END ASC NULLS LAST,
			CASE WHEN $10 = 'price_desc' THEN o.price END DESC NULLS LAST,
			o.created_at DESC, o.id`
	const query = `
		WITH page AS (
			SELECT o.*
			FROM orders o
			CROSS JOIN LATERAL (SELECT lower(concat_ws(' ', o.title, o.description)) AS activity) AS category_source
			WHERE (o.location IS NULL OR ST_DWithin(o.location, ST_MakePoint($1, $2)::geography, $3))
				AND ($6::text = '' OR strpos(lower(o.title), lower($6)) > 0
					OR strpos(lower(o.description), lower($6)) > 0
					OR strpos(lower(o.address), lower($6)) > 0)
				AND ($7::float8 = 0 OR o.price >= $7)` + categoryFilter + ordering + `
			LIMIT $4 OFFSET $5
		)
		SELECT
			o.id, o.user_id, u.name, u.rating, u.photo_url, o.title, o.description, o.price, o.address,
			ST_Y(o.location::geometry), ST_X(o.location::geometry), o.created_at,
			ST_Distance(o.location, ST_MakePoint($1, $2)::geography)
		FROM page o
		JOIN users u ON o.user_id = u.id` + ordering

	rows, err := r.db.Query(ctx, query, pgx.QueryExecModeCacheDescribe, lng, lat, radius, limit, offset, filters.Search, filters.Minimum, filters.Category, catalog.Patterns, filters.Sort)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	orders := make([]api.Order, 0)
	for rows.Next() {
		var o api.Order
		var lt, lg *float64
		if err := rows.Scan(
			&o.Id, &o.UserId, &o.UserName, &o.UserRating, &o.PhotoUrl, &o.Title, &o.Description, &o.Price, &o.Address,
			&lt, &lg, &o.CreatedAt, &o.Distance,
		); err != nil {
			return nil, err
		}
		if lt != nil && lg != nil {
			o.Location = &api.GeoPoint{Lat: lt, Lng: lg}
		}
		orders = append(orders, o)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return orders, nil
}

const cardQuery = `
		SELECT o.id, o.user_id, u.name, u.rating, u.photo_url,
		o.title, o.description, o.price, o.address, o.created_at
		FROM orders o
		JOIN users u ON u.id = o.user_id`

func (r *PostgresOrderRepository) LookupOrders(ctx context.Context, ids []uuid.UUID) ([]api.Order, error) {
	const query = cardQuery + `
		JOIN unnest($1::uuid[]) WITH ORDINALITY AS wanted(id, position) ON wanted.id = o.id
		ORDER BY wanted.position`
	return r.orderCards(ctx, query, ids)
}

func (r *PostgresOrderRepository) ListOrdersByUserID(ctx context.Context, userID string, limit, offset int) ([]api.Order, error) {
	const query = cardQuery + `
		WHERE o.user_id = $1
		ORDER BY o.created_at DESC, o.id
		LIMIT $2 OFFSET $3`

	return r.orderCards(ctx, query, userID, limit, offset)
}

func (r *PostgresOrderRepository) orderCards(ctx context.Context, query string, args ...any) ([]api.Order, error) {
	rows, err := r.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	orders := make([]api.Order, 0)
	for rows.Next() {
		var o api.Order
		if err := rows.Scan(&o.Id, &o.UserId, &o.UserName, &o.UserRating, &o.PhotoUrl,
			&o.Title, &o.Description, &o.Price, &o.Address, &o.CreatedAt); err != nil {
			return nil, err
		}
		orders = append(orders, o)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return orders, nil
}
