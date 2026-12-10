package repository

import (
	"context"
	"errors"
	"usluji/internal/api"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type OrderRepository interface {
	CreateOrder(ctx context.Context, userID string, req api.CreateOrderRequest) (string, error)
	GetOrderByID(ctx context.Context, viewerID, orderID string) (api.Order, error)
	ListOrders(ctx context.Context, lat, lng, radius float64, limit, offset int) ([]api.Order, error)
	ListOrdersByUserID(ctx context.Context, userID string, limit int) ([]api.Order, error)
	ExistsByIDAndUserID(ctx context.Context, orderID, userID string) (bool, error)
}

type PostgresOrderRepository struct {
	db *pgxpool.Pool
}

func NewPostgresOrderRepository(db *pgxpool.Pool) *PostgresOrderRepository {
	return &PostgresOrderRepository{db: db}
}

func (r *PostgresOrderRepository) CreateOrder(ctx context.Context, userID string, req api.CreateOrderRequest) (string, error) {
	const query = `
		INSERT INTO orders (user_id, title, description, price, address, location)
		VALUES ($1, $2, $3, $4, $5,
			CASE WHEN $6::float8 IS NOT NULL AND $7::float8 IS NOT NULL
			THEN ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography END)
		RETURNING id`

	var orderID string
	err := r.db.QueryRow(ctx, query, userID, req.Title, req.Description, req.Price, req.Address, req.Lng, req.Lat).Scan(&orderID)
	if err != nil {
		return "", err
	}
	return orderID, nil
}

func (r *PostgresOrderRepository) GetOrderByID(ctx context.Context, viewerID, orderID string) (api.Order, error) {
	const query = `
		SELECT
			o.id, o.user_id, u.name, u.rating, u.photo_url, o.title, o.description, o.price, o.address,
			ST_Y(o.location::geometry), ST_X(o.location::geometry), o.created_at,
			CASE
				WHEN o.user_id = $1 OR EXISTS (
					SELECT 1 FROM responses r
					WHERE r.order_id = o.id AND r.user_id = $1 AND r.status = 'accepted'
				) THEN u.tg_username
			END
		FROM orders o
		JOIN users u ON o.user_id = u.id
		WHERE o.id = $2`

	var o api.Order
	var lat, lng *float64
	err := r.db.QueryRow(ctx, query, viewerID, orderID).Scan(
		&o.Id, &o.UserId, &o.UserName, &o.UserRating, &o.PhotoUrl, &o.Title, &o.Description, &o.Price, &o.Address,
		&lat, &lng, &o.CreatedAt, &o.TgUsername,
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

func (r *PostgresOrderRepository) ListOrders(ctx context.Context, lat, lng, radius float64, limit, offset int) ([]api.Order, error) {
	const query = `
		SELECT
			o.id, o.user_id, u.name, u.rating, u.photo_url, o.title, o.description, o.price, o.address,
			ST_Y(o.location::geometry), ST_X(o.location::geometry), o.created_at,
			ST_Distance(o.location, ST_MakePoint($1, $2)::geography)
		FROM orders o
		JOIN users u ON o.user_id = u.id
		WHERE o.location IS NULL OR ST_DWithin(o.location, ST_MakePoint($1, $2)::geography, $3)
		ORDER BY o.created_at DESC
		LIMIT $4 OFFSET $5`

	rows, err := r.db.Query(ctx, query, lng, lat, radius, limit, offset)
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

func (r *PostgresOrderRepository) ListOrdersByUserID(ctx context.Context, userID string, limit int) ([]api.Order, error) {
	const query = `
		SELECT id, title, price, created_at
		FROM orders WHERE user_id = $1
		ORDER BY created_at DESC LIMIT $2`

	rows, err := r.db.Query(ctx, query, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	orders := make([]api.Order, 0)
	for rows.Next() {
		var o api.Order
		if err := rows.Scan(&o.Id, &o.Title, &o.Price, &o.CreatedAt); err != nil {
			return nil, err
		}
		orders = append(orders, o)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return orders, nil
}

func (r *PostgresOrderRepository) ExistsByIDAndUserID(ctx context.Context, orderID, userID string) (bool, error) {
	const query = `SELECT EXISTS(SELECT 1 FROM orders WHERE id = $1 AND user_id = $2)`

	var exists bool
	err := r.db.QueryRow(ctx, query, orderID, userID).Scan(&exists)
	return exists, err
}
