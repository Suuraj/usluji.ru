package database

import (
	"errors"
	"testing"
	"usluji/internal/api"
	"usluji/internal/repository"

	"github.com/google/uuid"
)

func TestUpdateOrder(t *testing.T) {
	ctx := t.Context()
	db := testDatabase(t)
	orders := repository.NewPostgresOrderRepository(db)
	responses := repository.NewPostgresResponseRepository(db)
	owner, other := uuid.NewString(), uuid.NewString()
	if _, err := db.Exec(ctx, "INSERT INTO users(id,tg_id,name) VALUES($1,1,'Owner'),($2,2,'Other')", owner, other); err != nil {
		t.Fatal(err)
	}
	input := api.OrderInput{Title: "Доставка", Description: "Забрать посылку"}
	id, err := orders.CreateOrder(ctx, owner, input)
	if err != nil {
		t.Fatal(err)
	}
	if err := responses.CreateApply(ctx, id, other); err != nil {
		t.Fatal(err)
	}
	read := func() api.Order {
		t.Helper()
		order, err := orders.GetOrderByID(ctx, other, id)
		if err != nil {
			t.Fatal(err)
		}
		return order
	}
	before := read()
	updated := api.OrderInput{
		Title: "Доставка цветов", Description: "Забрать букет",
		Price: new(int64(2500)), Address: new("Москва"), Lat: new(55.75), Lng: new(37.625),
	}
	if err := orders.UpdateOrder(ctx, other, id, updated); !errors.Is(err, repository.ErrNotFound) {
		t.Fatalf("non-owner update: %v", err)
	}
	if err := orders.UpdateOrder(ctx, owner, uuid.NewString(), updated); !errors.Is(err, repository.ErrNotFound) {
		t.Fatalf("missing order: %v", err)
	}
	if got := read(); got.Title != input.Title || got.Price != nil || got.Location != nil {
		t.Fatal("unauthorized edit changed the order")
	}
	if err := orders.UpdateOrder(ctx, owner, id, updated); err != nil {
		t.Fatal(err)
	}
	got := read()
	if got.Title != updated.Title || got.Description != updated.Description ||
		got.Price == nil || *got.Price != *updated.Price || got.Address == nil || *got.Address != *updated.Address ||
		got.Location == nil || got.Location.Lat == nil || *got.Location.Lat != *updated.Lat ||
		got.Location.Lng == nil || *got.Location.Lng != *updated.Lng {
		t.Fatalf("wrong order fields: %+v", got)
	}
	if got.Id != before.Id || got.UserId != before.UserId || !got.CreatedAt.Equal(before.CreatedAt) ||
		got.MyResponse == nil || before.MyResponse == nil || *got.MyResponse != *before.MyResponse {
		t.Fatal("editing changed the order identity, publication date or application")
	}
	if err := orders.UpdateOrder(ctx, owner, id, input); err != nil {
		t.Fatal(err)
	}
	if got := read(); got.Address != nil || got.Location != nil || got.Price != nil {
		t.Fatal("optional fields were not cleared")
	}
}
