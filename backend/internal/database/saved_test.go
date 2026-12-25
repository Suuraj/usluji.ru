package database

import (
	"os"
	"strings"
	"testing"
	"usluji/internal/repository"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgxpool"
)

func testDatabase(t *testing.T) *pgxpool.Pool {
	t.Helper()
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
	t.Cleanup(db.Close)
	temporary := strings.ReplaceAll(schema, "CREATE TABLE IF NOT EXISTS", "CREATE TEMP TABLE")
	if _, err := db.Exec(ctx, temporary); err != nil {
		t.Fatal(err)
	}
	return db
}

func TestSavedOrders(t *testing.T) {
	ctx := t.Context()
	db := testDatabase(t)
	first, second, order := uuid.NewString(), uuid.NewString(), uuid.New()
	if _, err := db.Exec(ctx, "INSERT INTO users (id,tg_id,name) VALUES ($1,1,'A'),($2,2,'B')", first, second); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(ctx, "INSERT INTO orders (id,user_id,title,description) VALUES ($1,$2,'test','test')", order, first); err != nil {
		t.Fatal(err)
	}
	saved := repository.NewSavedOrders(db)
	check := func(user string, count int) {
		t.Helper()
		ids, err := saved.List(ctx, user)
		if err != nil || len(ids) != count || (count == 1 && ids[0] != order) {
			t.Fatalf("expected %d bookmarks, got %v (%v)", count, ids, err)
		}
	}
	add := func(user string) {
		t.Helper()
		confirmed, err := saved.Add(ctx, user, []uuid.UUID{order, order, uuid.New()})
		if err != nil || len(confirmed) != 1 || confirmed[0] != order {
			t.Fatalf("confirmed %v (%v)", confirmed, err)
		}
	}
	add(first)
	add(first)
	check(first, 1)
	check(second, 0)
	add(second)
	if err := saved.Remove(ctx, first, order); err != nil {
		t.Fatal(err)
	}
	check(first, 0)
	check(second, 1)
	if _, err := db.Exec(ctx, "DELETE FROM pg_temp.orders WHERE id=$1", order); err != nil {
		t.Fatal(err)
	}
	check(second, 0)
}
