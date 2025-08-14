import { useMemo } from "react";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EditIcon, DownloadIcon, BarChart3Icon } from "lucide-react";

interface ChartArtifactProps {
  data: {
    title: string;
    chartType: 'bar' | 'line' | 'pie' | 'area';
    data: any[];
    config?: any;
    content?: any;
  };
  title: string;
  onEdit: () => void;
  onDownload: () => void;
}

const COLORS = ['#1A73E8', '#34A853', '#EA4335', '#FBBC04', '#9C27B0', '#FF9800'];

export default function ChartArtifact({ data, title, onEdit, onDownload }: ChartArtifactProps) {
  const chartData = useMemo(() => {
    // Handle different data formats
    if (data.data && Array.isArray(data.data)) {
      return data.data;
    }
    
    if (data.content && data.content.data) {
      return data.content.data;
    }

    // Fallback sample data for demo
    return [
      { name: 'Revenue', value: 125000000, change: 18 },
      { name: 'Net Profit', value: 32000000, change: 25 },
      { name: 'Profit Margin', value: 25.6, change: 1.2 },
      { name: 'Growth Rate', value: 18, change: 3 }
    ];
  }, [data]);

  const chartType = data.chartType || 'bar';

  const renderChart = () => {
    switch (chartType) {
      case 'line':
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#1A73E8" 
              strokeWidth={2}
            />
          </LineChart>
        );

      case 'pie':
        return (
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        );

      case 'bar':
      default:
        return (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value, name) => {
              if (name === 'value' && typeof value === 'number') {
                return value > 1000000 
                  ? `$${(value / 1000000).toFixed(1)}M`
                  : value > 1000 
                    ? `$${(value / 1000).toFixed(0)}K`
                    : value;
              }
              return value;
            }} />
            <Legend />
            <Bar dataKey="value" fill="#1A73E8" />
          </BarChart>
        );
    }
  };

  return (
    <Card className="artifact-container bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <CardHeader className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3Icon className="h-5 w-5 text-google-green" />
            <span className="font-medium text-sm" data-testid="text-chart-title">
              {title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              data-testid="button-edit-chart"
              size="sm"
              className="text-xs px-2 py-1 bg-google-blue text-white hover:bg-blue-600"
              onClick={onEdit}
            >
              <EditIcon className="h-3 w-3 mr-1" />
              Edit
            </Button>
            <Button
              data-testid="button-download-chart"
              size="sm"
              variant="outline"
              className="text-xs px-2 py-1"
              onClick={onDownload}
            >
              <DownloadIcon className="h-3 w-3 mr-1" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="mb-4">
          <h4 className="font-semibold mb-2">Key Financial Metrics (FY 2023)</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {chartData.slice(0, 4).map((item, index) => (
              <div 
                key={index}
                data-testid={`metric-${index}`}
                className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className={`text-2xl font-bold ${
                  index === 0 ? 'text-google-green' : 
                  index === 1 ? 'text-google-blue' :
                  index === 2 ? 'text-google-yellow' : 
                  'text-neutral-dark dark:text-white'
                }`}>
                  {typeof item.value === 'number' && item.value > 1000000
                    ? `$${Math.round(item.value / 1000000)}M`
                    : typeof item.value === 'number' && item.value > 100
                    ? `${item.value.toFixed(1)}%`
                    : item.value
                  }
                </div>
                <div className="text-sm text-neutral-medium">{item.name}</div>
                {item.change && (
                  <div className="text-xs text-google-green">
                    ↑ {item.change}%
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Chart Container */}
        <div className="h-64 w-full" data-testid="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
