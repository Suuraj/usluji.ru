package handlers

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"usluji/internal/api"
	"usluji/internal/repository"
	"usluji/internal/service"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	openapi_types "github.com/oapi-codegen/runtime/types"
)

func TestUpdateOrderRejectsInvalidInput(t *testing.T) {
	gin.SetMode(gin.TestMode)
	for _, body := range []string{
		`{}`,
		`{"title":"  ","description":"text"}`,
		`{"title":"title","description":"  "}`,
		`{"title":"` + strings.Repeat("я", 101) + `","description":"text"}`,
		`{"title":"title","description":"text","price":0}`,
		`{"title":"title","description":"text","price":1.5}`,
		`{"title":"title","description":"text","lng":12}`,
		`{"title":"title","description":"text","lat":91,"lng":12}`,
		`{"title":"title","description":"text","lat":45,"lng":-181}`,
	} {
		recorder := httptest.NewRecorder()
		ctx, _ := gin.CreateTestContext(recorder)
		ctx.Set("userID", uuid.NewString())
		ctx.Request = httptest.NewRequest(http.MethodPut, "/", strings.NewReader(body))
		new(Server).UpdateOrder(ctx, uuid.New())
		if recorder.Code != http.StatusBadRequest {
			t.Errorf("status = %d for %s", recorder.Code, body)
		}
	}
}

type orderViewerRepository struct {
	repository.OrderRepository
	viewerID string
}

func (r *orderViewerRepository) GetOrderByID(
	_ context.Context,
	viewerID string,
	_ string,
) (api.Order, error) {
	r.viewerID = viewerID
	return api.Order{}, nil
}

func TestGetOrderSupportsOptionalViewer(t *testing.T) {
	gin.SetMode(gin.TestMode)
	for _, viewerID := range []string{"", "authenticated-user"} {
		t.Run(viewerID, func(t *testing.T) {
			repo := &orderViewerRepository{}
			server := &Server{Orders: service.NewOrderService(repo)}
			recorder := httptest.NewRecorder()
			ctx, _ := gin.CreateTestContext(recorder)
			ctx.Request = httptest.NewRequest(http.MethodGet, "/api/orders/00000000-0000-0000-0000-000000000000", nil)
			if viewerID != "" {
				ctx.Set("userID", viewerID)
			}

			server.GetOrder(ctx, openapi_types.UUID{})

			if recorder.Code != http.StatusOK {
				t.Fatalf("status = %d, want %d", recorder.Code, http.StatusOK)
			}
			if repo.viewerID != viewerID {
				t.Fatalf("viewerID = %q, want %q", repo.viewerID, viewerID)
			}
		})
	}
}
