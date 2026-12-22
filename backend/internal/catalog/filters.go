package catalog

import (
	_ "embed"
	"strings"
)

//go:embed categories.json
var Patterns string

type Filters struct {
	Search, Category, Sort string
	Minimum                float64
}

func NewFilters(q, category, sort *string, minimum *float64) Filters {
	var f Filters
	if q != nil {
		f.Search = strings.TrimSpace(*q)
	}
	if category != nil {
		f.Category = *category
	}
	if sort != nil {
		f.Sort = *sort
	}
	if minimum != nil && *minimum > 0 {
		f.Minimum = *minimum
	}
	return f
}
