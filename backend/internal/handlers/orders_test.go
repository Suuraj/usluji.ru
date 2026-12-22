package handlers

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"usluji/internal/api"
	"usluji/internal/repository"
	"usluji/internal/service"

	"github.com/gin-gonic/gin"
	openapi_types "github.com/oapi-codegen/runtime/types"
)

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
