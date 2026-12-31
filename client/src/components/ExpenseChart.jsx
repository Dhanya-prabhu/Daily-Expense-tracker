import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { formatCurrency, getCategoryMeta } from '../utils/constants';
import { ChartIcon } from './Icons';

const CategoryTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{item.category}</div>
      <div className="chart-tooltip-value tabular-nums">{formatCurrency(item.total)}</div>
      <div className="chart-tooltip-meta">
        {item.percentage}% &bull; {item.count} {item.count === 1 ? 'expense' : 'expenses'}
      </div>
    </div>
  );
};

const MonthlyTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>
      <div className="chart-tooltip-value tabular-nums">{formatCurrency(item.total)}</div>
      <div className="chart-tooltip-meta">
        {item.count} {item.count === 1 ? 'transaction' : 'transactions'}
      </div>
    </div>
  );
};

/**
 * Category-wise spending Donut Chart built with Recharts.
 */
const ExpenseChart = ({ data = [], showLegend = true, emptyMessage = 'Add expenses to visualize your category breakdown.' }) => {
  if (!data || data.length === 0) {
    return (
      <div className="empty-state" style={{ padding: '36px 16px' }}>
        <div className="empty-icon-wrap">
          <ChartIcon size={22} />
        </div>
        <h3 className="empty-title">No spending data yet</h3>
        <p className="empty-text">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={64}
              outerRadius={104}
              paddingAngle={2.5}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.category}
                  fill={getCategoryMeta(entry.category).color}
                />
              ))}
            </Pie>
            <Tooltip content={<CategoryTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {showLegend && (
        <div className="chart-legend-list">
          {data.map((item) => {
            const meta = getCategoryMeta(item.category);
            return (
              <div className="chart-legend-row" key={item.category}>
                <span className="chart-legend-label">
                  <span
                    className="legend-swatch"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span>{item.category}</span>
                </span>
                <span className="chart-legend-values tabular-nums">
                  <span>{formatCurrency(item.total)}</span>
                  <span className="chart-legend-pct">{item.percentage}%</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * Monthly spending summary Bar Chart built with Recharts.
 */
export const MonthlyBarChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div className="empty-state" style={{ padding: '36px 16px' }}>
        <div className="empty-icon-wrap">
          <ChartIcon size={22} />
        </div>
        <h3 className="empty-title">No monthly history yet</h3>
        <p className="empty-text">
          Monthly totals will appear here once you record expenses.
        </p>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6EBF2" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748B', fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748B', fontSize: 12 }}
            tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : val}`}
          />
          <Tooltip content={<MonthlyTooltip />} cursor={{ fill: '#F1F5F9' }} />
          <Bar
            dataKey="total"
            fill="#4F46E5"
            radius={[8, 8, 0, 0]}
            maxBarSize={52}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ExpenseChart;
