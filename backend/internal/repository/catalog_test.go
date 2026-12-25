package repository

import (
	"os"
	"testing"
	"usluji/internal/catalog"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

func TestCatalogBeforePagination(t *testing.T) {
	url := os.Getenv("CATALOG_TEST_DATABASE_URL")
	if url == "" {
		t.Skip("requires a PostGIS test database")
	}
	ctx := t.Context()
	cfg, err := pgxpool.ParseConfig(url)
	if err != nil {
		t.Fatal(err)
	}
	cfg.MaxConns = 1
	db, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	_, err = db.Exec(ctx, `
 CREATE TEMP TABLE users AS
 SELECT gen_random_uuid() id, i, 'Имя '||i AS name,
 CASE WHEN i=21 THEN 'Уборка после ремонта' ELSE 'Курьер' END AS role,
 'Мастер' AS description, NULL::text photo_url, NULL::text address,
 (5-i*0.1)::numeric rating, NULL::geography location, now() created_at
 FROM generate_series(1,21) i;
 CREATE TEMP TABLE orders AS
 SELECT gen_random_uuid() id, id user_id, role title, description,
 i::bigint price, address, location, now()-i*interval '1 day' created_at FROM users;
 `)
	if err != nil {
		t.Fatal(err)
	}
	orders := NewPostgresOrderRepository(db)
	users := NewPostgresUserRepository(db)
	first, err := orders.ListOrders(ctx, 0, 0, 100, catalog.Filters{}, 2, 0)
	if err != nil || len(first) != 2 {
		t.Fatalf("expected two orders: %v", err)
	}
	cards, err := orders.LookupOrders(ctx, []uuid.UUID{first[1].Id, uuid.New(), first[0].Id})
	if err != nil || len(cards) != 2 || cards[0].Id != first[1].Id || cards[1].Id != first[0].Id {
		t.Fatalf("lookup order: %v %v", cards, err)
	}
	f := catalog.Filters{Category: "cleaning", Search: "УБОР", Minimum: 21}
	result, err := orders.ListOrders(ctx, 0, 0, 100, f, 20, 0)
	if err != nil || len(result) != 1 || result[0].Title != "Уборка после ремонта" {
		t.Fatalf("filtered orders: %v %v", result, err)
	}
	for _, filter := range []catalog.Filters{{Search: "%"}, {Search: "_"}, {Category: "repair"}, {Category: "pets"}} {
		items, err := orders.ListOrders(ctx, 0, 0, 100, filter, 20, 0)
		if err != nil || len(items) != 0 {
			t.Fatalf("unexpected matches for %+v: %v %v", filter, items, err)
		}
	}
	f.Minimum = 2.9
	profiles, err := users.ListProfiles(ctx, 0, 0, 100, f, 20, 0)
	if err != nil || len(profiles) != 1 {
		t.Fatalf("filtered profiles: %v %v", profiles, err)
	}
	f.Minimum = 3
	profiles, err = users.ListProfiles(ctx, 0, 0, 100, f, 20, 0)
	if err != nil || len(profiles) != 0 {
		t.Fatalf("rating threshold: %v %v", profiles, err)
	}
	result, err = orders.ListOrders(ctx, 0, 0, 100, catalog.Filters{Sort: "price_desc"}, 1, 0)
	if err != nil || len(result) != 1 || result[0].Title != "Уборка после ремонта" {
		t.Fatalf("sorted orders: %v %v", result, err)
	}
}
