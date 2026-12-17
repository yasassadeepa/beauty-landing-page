package service

import (
	"testing"

	"github.com/google/uuid"
	"github.com/kiyona/ref-api/internal/domain"
	"github.com/shopspring/decimal"
)

func kiyonaDefaultPlan() domain.CommissionPlan {
	return domain.CommissionPlan{
		ID:                uuid.New(),
		Name:              "JS Enterprises 6-Layer Standard Plan",
		CalculationBase:   domain.CalcBaseMarketPrice,
		MissingUplineRule: domain.MissingUplineRetained,
		MaxLayers:         6,
		LayerPercentages: domain.LayerConfigList{
			{Layer: 1, Pct: decimal.RequireFromString("33.00"), Label: "Direct Seller"},
			{Layer: 2, Pct: decimal.RequireFromString("7.00"), Label: "Introducer"},
			{Layer: 3, Pct: decimal.RequireFromString("4.00"), Label: "Layer 3"},
			{Layer: 4, Pct: decimal.RequireFromString("3.00"), Label: "Layer 4"},
			{Layer: 5, Pct: decimal.RequireFromString("1.50"), Label: "Layer 5"},
			{Layer: 6, Pct: decimal.RequireFromString("1.00"), Label: "Layer 6"},
		},
	}
}

func makeDistributors(count int) []domain.Distributor {
	out := make([]domain.Distributor, count)
	for i := 0; i < count; i++ {
		out[i] = domain.Distributor{
			ID:              uuid.New(),
			DistributorCode: "KIY-TEST000" + string(rune('1'+i)),
			Status:          "ACTIVE",
		}
	}
	return out
}

func TestCalculateOrderProfitSplit_AryaSandhiOil_All6Layers(t *testing.T) {
	plan := kiyonaDefaultPlan()
	upline := makeDistributors(6)
	items := []CommissionLineInput{
		{
			UnitCostPrice:   decimal.RequireFromString("650.00"),
			UnitMarketPrice: decimal.RequireFromString("1885.00"),
			Quantity:        1,
		},
	}
	alpha := decimal.RequireFromString("10.00")

	res := CalculateOrderProfitSplit(items, plan, upline, alpha)

	assertDecimalEq(t, "TotalMarketRevenue", "1885.00", res.TotalMarketRevenue)
	assertDecimalEq(t, "TotalUnitCost", "650.00", res.TotalUnitCost)
	assertDecimalEq(t, "TotalDistributorCommissions", "933.08", res.TotalDistributorCommissions)
	assertDecimalEq(t, "BrandGrossProfit", "301.92", res.BrandGrossProfit)
	assertDecimalEq(t, "SuperAdminShare", "30.19", res.SuperAdminShare)
	assertDecimalEq(t, "BrandNetProfit", "271.73", res.BrandNetProfit)

	if len(res.LayerPayouts) != 6 {
		t.Fatalf("expected 6 layer payouts, got %d", len(res.LayerPayouts))
	}
}

func TestCalculateOrderProfitSplit_MissingUpperLayersRetainedByBrand(t *testing.T) {
	plan := kiyonaDefaultPlan()
	// Only L1 and L2 exist; L3-L6 (9.5%) must be retained by Brand Admin
	upline := makeDistributors(2)
	items := []CommissionLineInput{
		{
			UnitCostPrice:   decimal.RequireFromString("650.00"),
			UnitMarketPrice: decimal.RequireFromString("1885.00"),
			Quantity:        1,
		},
	}
	alpha := decimal.RequireFromString("10.00")

	res := CalculateOrderProfitSplit(items, plan, upline, alpha)

	// L1 (622.05) + L2 (131.95) = 754.00
	assertDecimalEq(t, "TotalDistributorCommissions", "754.00", res.TotalDistributorCommissions)
	// P_brand = 1885.00 - 650.00 - 754.00 = 481.00
	assertDecimalEq(t, "BrandGrossProfit", "481.00", res.BrandGrossProfit)
	// S_admin = 481.00 * 10% = 48.10
	assertDecimalEq(t, "SuperAdminShare", "48.10", res.SuperAdminShare)
	// N_brand = 481.00 - 48.10 = 432.90
	assertDecimalEq(t, "BrandNetProfit", "432.90", res.BrandNetProfit)
}

func TestCalculateOrderProfitSplit_DirectNoReferral(t *testing.T) {
	plan := kiyonaDefaultPlan()
	items := []CommissionLineInput{
		{
			UnitCostPrice:   decimal.RequireFromString("650.00"),
			UnitMarketPrice: decimal.RequireFromString("1885.00"),
			Quantity:        1,
		},
	}
	alpha := decimal.RequireFromString("10.00")

	res := CalculateOrderProfitSplit(items, plan, nil, alpha)

	assertDecimalEq(t, "TotalDistributorCommissions", "0.00", res.TotalDistributorCommissions)
	assertDecimalEq(t, "BrandGrossProfit", "1235.00", res.BrandGrossProfit)
	assertDecimalEq(t, "SuperAdminShare", "123.50", res.SuperAdminShare)
	assertDecimalEq(t, "BrandNetProfit", "1111.50", res.BrandNetProfit)
}

func assertDecimalEq(t *testing.T, name, expected string, actual decimal.Decimal) {
	t.Helper()
	exp := decimal.RequireFromString(expected)
	if !actual.Equal(exp) {
		t.Errorf("%s: expected %s, got %s", name, exp.StringFixed(2), actual.StringFixed(2))
	}
}

