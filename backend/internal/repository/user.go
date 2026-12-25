package repository

import (
	"context"
	"errors"
	"usluji/internal/api"
	"usluji/internal/catalog"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type UserRepository interface {
	UpsertTelegramUser(ctx context.Context, tgID int64, fullName string, username, photoURL *string) (string, error)
	GetProfileByID(ctx context.Context, viewerID, profileID string) (api.User, error)
	ListProfiles(ctx context.Context, lat, lng, radius float64, filters catalog.Filters, limit, offset int) ([]api.User, error)
	UpdateProfile(ctx context.Context, userID string, req api.UpdateProfileRequest) error
}

type PostgresUserRepository struct {
	db *pgxpool.Pool
}

func NewPostgresUserRepository(db *pgxpool.Pool) *PostgresUserRepository {
	return &PostgresUserRepository{db: db}
}

func (r *PostgresUserRepository) UpsertTelegramUser(ctx context.Context, tgID int64, fullName string, username, photoURL *string) (string, error) {
	const query = `
		INSERT INTO users (tg_id, name, tg_username, photo_url)
		VALUES ($1, $2, $3, $4)
		ON CONFLICT (tg_id) DO UPDATE SET
			tg_username = EXCLUDED.tg_username,
			photo_url = EXCLUDED.photo_url
		RETURNING id`

	var userID string
	err := r.db.QueryRow(ctx, query, tgID, fullName, username, photoURL).Scan(&userID)
	if err != nil {
		return "", err
	}
	return userID, nil
}

func (r *PostgresUserRepository) GetProfileByID(ctx context.Context, viewerID, profileID string) (api.User, error) {
	const query = `
		SELECT id, name, role, description, photo_url, address, rating, created_at,
			ST_Y(location::geometry), ST_X(location::geometry),
			CASE
				WHEN id = $1 OR EXISTS (
					SELECT 1 FROM responses r
					JOIN orders o ON r.order_id = o.id
					WHERE ((r.user_id = $2 AND o.user_id = $1) OR (r.user_id = $1 AND o.user_id = $2))
						AND r.status = 'accepted'
				) THEN tg_username
			END
		FROM users WHERE id = $2`

	var u api.User
	var lat, lng *float64
	err := r.db.QueryRow(ctx, query, viewerID, profileID).Scan(
		&u.Id, &u.Name, &u.Role, &u.Description, &u.PhotoUrl, &u.Address, &u.Rating, &u.CreatedAt,
		&lat, &lng, &u.TgUsername,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return api.User{}, ErrNotFound
		}
		return api.User{}, err
	}

	if lat != nil && lng != nil {
		u.Location = &api.GeoPoint{Lat: lat, Lng: lng}
	}

	return u, nil
}

func (r *PostgresUserRepository) ListProfiles(ctx context.Context, lat, lng, radius float64, filters catalog.Filters, limit, offset int) ([]api.User, error) {
	const query = `
		SELECT
			id, name, role, description, photo_url, address, rating,
			ST_Y(location::geometry), ST_X(location::geometry),
			ST_Distance(location, ST_MakePoint($1, $2)::geography)
		FROM users
		CROSS JOIN LATERAL (SELECT lower(concat_ws(' ', role, description)) AS activity) AS category_source
		WHERE (location IS NULL OR ST_DWithin(location, ST_MakePoint($1, $2)::geography, $3))
			AND ($6::text = '' OR strpos(lower(name), lower($6)) > 0
				OR strpos(lower(role), lower($6)) > 0
				OR strpos(lower(description), lower($6)) > 0
				OR strpos(lower(address), lower($6)) > 0)
			AND ($7::float8 = 0 OR rating >= $7)` + categoryFilter + `
		ORDER BY CASE WHEN $10::text = 'distance' THEN ST_Distance(location, ST_MakePoint($1, $2)::geography) END NULLS LAST,
			rating DESC NULLS LAST, created_at DESC, id
		LIMIT $4 OFFSET $5`

	rows, err := r.db.Query(ctx, query, pgx.QueryExecModeCacheDescribe, lng, lat, radius, limit, offset, filters.Search, filters.Minimum, filters.Category, catalog.Patterns, filters.Sort)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	profiles := make([]api.User, 0)
	for rows.Next() {
		var u api.User
		var lt, lg *float64
		if err := rows.Scan(&u.Id, &u.Name, &u.Role, &u.Description, &u.PhotoUrl, &u.Address, &u.Rating, &lt, &lg, &u.Distance); err != nil {
			return nil, err
		}
		if lt != nil && lg != nil {
			u.Location = &api.GeoPoint{Lat: lt, Lng: lg}
		}
		profiles = append(profiles, u)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return profiles, nil
}

func (r *PostgresUserRepository) UpdateProfile(ctx context.Context, userID string, req api.UpdateProfileRequest) error {
	const query = `
		UPDATE users
		SET name = $1, role = $2, description = $3, address = $4,
		    location = CASE WHEN $5::float8 IS NOT NULL AND $6::float8 IS NOT NULL
                       THEN ST_SetSRID(ST_MakePoint($5, $6), 4326)::geography END
		WHERE id = $7`

	_, err := r.db.Exec(ctx, query, req.Name, req.Role, req.Description, req.Address, req.Lng, req.Lat, userID)
	return err
}
