import React from 'react';

interface ChartProps {
  data: any;
  options?: any;
  className?: string;
}

// Simple Line Chart using CSS and HTML
export const SimpleLineChart: React.FC<ChartProps> = ({ data, className = "" }) => {
  if (!data?.labels || !data?.datasets?.[0]?.data) {
    return (
      <div className={`flex items-center justify-center h-64 text-gray-500 ${className}`}>
        No data available
      </div>
    );
  }

  const maxValue = Math.max(...data.datasets[0].data);
  const minValue = Math.min(...data.datasets[0].data);
  const range = maxValue - minValue || 1;

  return (
    <div className={`w-full h-64 ${className}`}>
      <div className="h-full flex items-end justify-between px-2 pb-4 bg-gray-50 rounded">
        {data.labels.map((label: string, index: number) => {
          const value = data.datasets[0].data[index];
          const height = ((value - minValue) / range) * 80; // Use 80% of available height
          
          return (
            <div key={index} className="flex flex-col items-center flex-1 px-1">
              <div className="text-xs text-gray-600 mb-2 font-medium">{label}</div>
              <div className="w-full flex flex-col items-center">
                <div className="text-xs text-gray-500 mb-1 font-semibold">${value.toLocaleString()}</div>
                <div 
                  className="w-full bg-blue-500 rounded-t shadow-sm hover:bg-blue-600 transition-colors"
                  style={{ 
                    height: `${Math.max(height, 8)}px`,
                    minHeight: '8px'
                  }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Simple Bar Chart
export const SimpleBarChart: React.FC<ChartProps> = ({ data, className = "" }) => {
  if (!data?.labels || !data?.datasets?.[0]?.data) {
    return (
      <div className={`flex items-center justify-center h-64 text-gray-500 ${className}`}>
        No data available
      </div>
    );
  }

  const maxValue = Math.max(...data.datasets[0].data);

  return (
    <div className={`w-full h-64 ${className}`}>
      <div className="h-full flex items-end justify-between px-2 pb-4 space-x-1 bg-gray-50 rounded">
        {data.labels.map((label: string, index: number) => {
          const value = data.datasets[0].data[index];
          const height = (value / maxValue) * 80; // Use 80% of available height
          const colors = ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-red-500', 'bg-purple-500'];
          const colorClass = colors[index % colors.length];
          
          return (
            <div key={index} className="flex flex-col items-center flex-1 px-1">
              <div className="text-xs text-gray-600 mb-2 text-center font-medium">{label}</div>
              <div className="w-full flex flex-col items-center">
                <div className="text-xs text-gray-500 mb-1 font-semibold">{value.toFixed(1)}%</div>
                <div 
                  className={`w-full ${colorClass} rounded-t shadow-sm hover:opacity-80 transition-opacity`}
                  style={{ 
                    height: `${Math.max(height, 8)}px`,
                    minHeight: '8px'
                  }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Simple Doughnut Chart
export const SimpleDoughnutChart: React.FC<ChartProps> = ({ data, className = "" }) => {
  if (!data?.labels || !data?.datasets?.[0]?.data) {
    return (
      <div className={`flex items-center justify-center h-64 text-gray-500 ${className}`}>
        No data available
      </div>
    );
  }

  const total = data.datasets[0].data.reduce((sum: number, value: number) => sum + value, 0);
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className={`w-full h-64 ${className}`}>
      <div className="flex items-center justify-center h-full bg-gray-50 rounded p-4">
        <div className="flex items-center space-x-8">
          {/* Visual Chart Representation */}
          <div className="relative w-32 h-32">
            <div className="w-32 h-32 rounded-full border-8 border-gray-200 relative overflow-hidden">
              {data.labels.map((label: string, index: number) => {
                const value = data.datasets[0].data[index];
                const percentage = (value / total) * 100;
                const startAngle = data.labels.slice(0, index).reduce((acc: number, _: string, i: number) => acc + (data.datasets[0].data[i] / total) * 360, 0);
                const endAngle = startAngle + (percentage * 3.6); // 3.6 degrees per 1%
                
                return (
                  <div
                    key={index}
                    className="absolute inset-0"
                    style={{
                      background: `conic-gradient(from ${startAngle}deg, ${colors[index % colors.length]} ${startAngle}deg ${endAngle}deg, transparent ${endAngle}deg)`
                    }}
                  />
                );
              })}
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">{total}</div>
                <div className="text-xs text-gray-600">Total</div>
              </div>
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex flex-col space-y-3">
            {data.labels.map((label: string, index: number) => {
              const value = data.datasets[0].data[index];
              const percentage = ((value / total) * 100).toFixed(1);
              
              return (
                <div key={index} className="flex items-center space-x-3">
                  <div 
                    className="w-5 h-5 rounded shadow-sm"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  ></div>
                  <span className="text-sm text-gray-700 font-medium">{label}</span>
                  <span className="text-sm font-bold text-gray-900">{percentage}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// Chart data generators
export const generateMonthlyRevenueData = (monthlyData: any[]) => {
  if (!monthlyData || monthlyData.length === 0) {
    return {
      labels: [],
      datasets: [{ label: 'Revenue', data: [] }]
    };
  }
  
  return {
    labels: monthlyData.map(item => item.MonthName || item.monthName),
    datasets: [
      {
        label: 'Revenue',
        data: monthlyData.map(item => item.Revenue || item.revenue),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  };
};

export const generatePropertyPerformanceData = (properties: any[]) => {
  if (!properties || properties.length === 0) {
    return {
      labels: [],
      datasets: [{ label: 'Occupancy Rate (%)', data: [] }]
    };
  }
  
  return {
    labels: properties.map(prop => prop.PropertyName || prop.propertyName),
    datasets: [
      {
        label: 'Occupancy Rate (%)',
        data: properties.map(prop => prop.OccupancyRate || prop.occupancyRate),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 1,
      },
    ],
  };
};

export const generateExpenseBreakdownData = (expenses: any[]) => {
  return {
    labels: expenses.map(exp => exp.Category || exp.category),
    datasets: [
      {
        label: 'Amount',
        data: expenses.map(exp => exp.Amount || exp.amount),
        backgroundColor: [
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderColor: [
          'rgb(239, 68, 68)',
          'rgb(245, 158, 11)',
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(139, 92, 246)',
        ],
        borderWidth: 1,
      },
    ],
  };
};

export const generateMaintenanceStatusData = (maintenanceData: any) => {
  const statusData = maintenanceData?.RequestsByStatus || maintenanceData?.requestsByStatus || [];
  
  return {
    labels: statusData.map((status: any) => status.Status || status.status),
    datasets: [
      {
        label: 'Number of Requests',
        data: statusData.map((status: any) => status.Count || status.count),
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',  // completed - green
          'rgba(245, 158, 11, 0.8)',  // pending - yellow
          'rgba(59, 130, 246, 0.8)',  // in_progress - blue
        ],
        borderColor: [
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(59, 130, 246)',
        ],
        borderWidth: 1,
      },
    ],
  };
};
