package service

import (
	"context"
	"github.com/google/uuid"
	"usluji/internal/api"
	"usluji/internal/catalog"
	"usluji/internal/repository"
)

type OrderService struct {
	orders repository.OrderRepository
}

func NewOrderService(orders repository.OrderRepository) *OrderService {
	return &OrderService{orders: orders}
}

func (s *OrderService) CreateOrder(ctx context.Context, userID string, req api.CreateOrderRequest) (string, error) {
	return s.orders.CreateOrder(ctx, userID, req)
}

func (s *OrderService) GetOrderByID(ctx context.Context, viewerID, orderID string) (api.Order, error) {
	return s.orders.GetOrderByID(ctx, viewerID, orderID)
}

func (s *OrderService) ListOrders(ctx context.Context, lat, lng, radius float64, filters catalog.Filters, page int) ([]api.Order, error) {
	limit := 20
	offset := (page - 1) * limit
	return s.orders.ListOrders(ctx, lat, lng, radius, filters, limit, offset)
}

func (s *OrderService) ListOrdersByUserID(ctx context.Context, userID string, page int) ([]api.Order, error) {
	limit := 20
	offset := (page - 1) * limit
	return s.orders.ListOrdersByUserID(ctx, userID, limit, offset)
}

func (s *OrderService) LookupOrders(ctx context.Context, ids []uuid.UUID) ([]api.Order, error) {
	return s.orders.LookupOrders(ctx, ids)
}
