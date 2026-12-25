package database

import (
	"errors"
	"testing"
	"usluji/internal/api"
	"usluji/internal/repository"

	"github.com/google/uuid"
)

func TestOfferLifecycle(t *testing.T) {
	ctx := t.Context()
	db := testDatabase(t)
	repo := repository.NewPostgresResponseRepository(db)
	orders := repository.NewPostgresOrderRepository(db)
	owner, recipient, other := uuid.NewString(), uuid.NewString(), uuid.NewString()
	order, another := uuid.NewString(), uuid.NewString()
	if _, err := db.Exec(ctx, `INSERT INTO users(id,tg_id,name,tg_username) VALUES
  ($1,1,'Owner','customer'),($2,2,'Alex','alex'),($3,3,'Sam','sam')`, owner, recipient, other); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(ctx, `INSERT INTO orders(id,user_id,title,description) VALUES
  ($1,$2,'First','test'),($3,$4,'Second','test')`, order, owner, another, other); err != nil {
		t.Fatal(err)
	}

	check := func(err, want error) {
		t.Helper()
		if !errors.Is(err, want) {
			t.Fatalf("got %v, want %v", err, want)
		}
	}
	check(repo.CreateOffer(ctx, other, recipient, order), repository.ErrForbidden)
	check(repo.CreateOffer(ctx, owner, owner, order), repository.ErrForbidden)
	check(repo.CreateApply(ctx, order, owner), repository.ErrForbidden)
	check(repo.CreateOffer(ctx, owner, recipient, order), nil)
	check(repo.CreateOffer(ctx, owner, recipient, order), repository.ErrDuplicateResponse)
	check(repo.CreateApply(ctx, order, recipient), repository.ErrDuplicateResponse)
	check(repo.CreateOffer(ctx, other, owner, another), nil)
	check(repo.CreateApply(ctx, order, other), nil)

	sent, err := repo.ListSentOffers(ctx, owner, 1)
	if err != nil || len(sent) != 1 || sent[0].UserId.String() != recipient || sent[0].Type != api.Offer ||
		sent[0].OrderTitle == nil || *sent[0].OrderTitle != "First" || sent[0].UserName == nil || *sent[0].UserName != "Alex" || sent[0].TgUsername != nil || sent[0].Status != api.ResponseStatusPending {
		t.Fatalf("sent: %+v %v", sent, err)
	}
	id := sent[0].Id.String()
	received, err := repo.ListMyResponses(ctx, recipient, api.Offer, new(1))
	if err != nil || len(received) != 1 || received[0].Id != sent[0].Id || received[0].UserId.String() != owner || received[0].TgUsername != nil {
		t.Fatalf("received: %+v %v", received, err)
	}
	applies, err := repo.ListOrderResponses(ctx, owner, order)
	if err != nil || len(applies) != 1 || applies[0].Type != api.Apply || applies[0].UserId.String() != other || applies[0].TgUsername != nil {
		t.Fatalf("applications: %+v %v", applies, err)
	}
	counts, err := repo.ActivityCounts(ctx, owner)
	if err != nil || counts != (api.ActivityCounts{Orders: 1, Offers: 1, Sent: 1}) {
		t.Fatalf("counts: %+v %v", counts, err)
	}
	for _, viewer := range []string{"", owner, recipient, other} {
		detail, err := orders.GetOrderByID(ctx, viewer, order)
		check(err, nil)
		if (detail.TgUsername != nil) != (viewer == owner) {
			t.Errorf("unexpected contact for %q", viewer)
		}
		switch viewer {
		case recipient:
			if detail.MyResponse == nil || detail.MyResponse.Id != sent[0].Id || detail.MyResponse.Type != api.Offer {
				t.Fatal("missing viewer offer")
			}
		case other:
			if detail.MyResponse == nil || detail.MyResponse.Type != api.Apply {
				t.Fatal("missing viewer application")
			}
		default:
			if detail.MyResponse != nil {
				t.Fatal("another user's activity exposed")
			}
		}
	}
	const accept = api.UpdateResponseStatusRequestStatusAccepted
	const reject = api.UpdateResponseStatusRequestStatusRejected
	check(repo.UpdateStatus(ctx, id, owner, accept), repository.ErrNotFound)
	check(repo.UpdateStatus(ctx, id, other, accept), repository.ErrNotFound)
	check(repo.DeleteResponse(ctx, id, recipient), repository.ErrNotFound)
	check(repo.DeleteResponse(ctx, id, other), repository.ErrNotFound)
	check(repo.DeleteResponse(ctx, id, owner), nil)
	received, err = repo.ListMyResponses(ctx, recipient, api.Offer, nil)
	if err != nil || len(received) != 0 {
		t.Fatalf("withdrawn: %+v %v", received, err)
	}
	check(repo.CreateOffer(ctx, owner, recipient, order), nil)
	sent, err = repo.ListSentOffers(ctx, owner, 1)
	if err != nil || len(sent) != 1 {
		t.Fatalf("sent again: %+v %v", sent, err)
	}
	id = sent[0].Id.String()
	check(repo.UpdateStatus(ctx, id, recipient, accept), nil)
	check(repo.UpdateStatus(ctx, id, recipient, reject), repository.ErrNotFound)
	check(repo.DeleteResponse(ctx, id, owner), repository.ErrNotFound)
	sent, err = repo.ListSentOffers(ctx, owner, 1)
	if err != nil || len(sent) != 1 || sent[0].TgUsername == nil || *sent[0].TgUsername != "alex" {
		t.Fatalf("accepted: %+v %v", sent, err)
	}
	detail, err := orders.GetOrderByID(ctx, recipient, order)
	if err != nil || detail.TgUsername == nil || *detail.TgUsername != "customer" || detail.MyResponse == nil || detail.MyResponse.Status != api.ResponseStatusAccepted {
		t.Fatalf("accepted order: %+v %v", detail, err)
	}
	check(repo.UpdateStatus(ctx, applies[0].Id.String(), other, accept), repository.ErrNotFound)
	check(repo.UpdateStatus(ctx, applies[0].Id.String(), owner, reject), nil)
	check(repo.DeleteResponse(ctx, applies[0].Id.String(), owner), repository.ErrNotFound)
	check(repo.DeleteResponse(ctx, applies[0].Id.String(), other), nil)
}

func TestOfferPages(t *testing.T) {
	ctx := t.Context()
	db := testDatabase(t)
	repo := repository.NewPostgresResponseRepository(db)
	owner, recipient := uuid.NewString(), uuid.NewString()
	if _, err := db.Exec(ctx, "INSERT INTO users(id,tg_id,name) VALUES($1,1,'Owner'),($2,2,'Recipient')", owner, recipient); err != nil {
		t.Fatal(err)
	}
	_, err := db.Exec(ctx, `WITH created AS (
  INSERT INTO orders(user_id,title,description) SELECT $1,'Offer '||i,'test' FROM generate_series(1,21) i RETURNING id
 ) INSERT INTO responses(order_id,user_id,type) SELECT id,$2,'offer' FROM created`, owner, recipient)
	if err != nil {
		t.Fatal(err)
	}
	all, err := repo.ListMyResponses(ctx, recipient, api.Offer, nil)
	if err != nil || len(all) != 21 {
		t.Fatalf("legacy: %d %v", len(all), err)
	}
	for page, want := range []int{20, 1, 0} {
		sent, err := repo.ListSentOffers(ctx, owner, page+1)
		if err != nil || len(sent) != want {
			t.Fatalf("sent page %d: %d %v", page+1, len(sent), err)
		}
		received, err := repo.ListMyResponses(ctx, recipient, api.Offer, new(page+1))
		if err != nil || len(received) != want {
			t.Fatalf("received page %d: %d %v", page+1, len(received), err)
		}
		for i, item := range sent {
			if item.Id != all[20*page+i].Id || item.Id != received[i].Id {
				t.Fatal("unstable pagination")
			}
		}
	}
}
