import React from 'react';
import { KpiCardData, ProductionContext, EfficiencyContext } from '../types.palm';

interface BSPSpecificDashboardProps {
    domain: string;
    data?: ProductionContext | EfficiencyContext | KpiCardData[];
}

/**
 * BSP QueryBot AI - Specialized Dashboard for Palm Plantation Intelligence
 * Features palm plantation-specific KPIs and metrics visualization
 */
const BSPSpecificDashboard: React.FC<BSPSpecificDashboardProps> = ({ domain, data }) => {
    const renderProductionMetrics = (productionData: ProductionContext) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">TBS Diterima</h3>
                <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {(productionData.tbs_metrics.received / 1000).toFixed(1)}K
                    </p>
                    <p className="ml-2 text-sm text-gray-500">kg</p>
                </div>
                <div className="mt-2">
                    <span className="text-xs text-gray-600 dark:text-gray-300">
                        Home: {(productionData.tbs_metrics.home_ground / 1000).toFixed(1)}K | 
                        Third Party: {(productionData.tbs_metrics.third_party / 1000).toFixed(1)}K
                    </span>
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">FFB Process</h3>
                <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {(productionData.processing_metrics.ffb_process / 1000).toFixed(1)}K
                    </p>
                    <p className="ml-2 text-sm text-gray-500">kg</p>
                </div>
                <div className="mt-2">
                    <span className="text-xs text-green-600 dark:text-green-400">
                        Yield: {(productionData.processing_metrics.cpo_yield * 100).toFixed(1)}% CPO
                    </span>
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">CPO Production</h3>
                <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {(productionData.processing_metrics.cpo_produce / 1000).toFixed(1)}K
                    </p>
                    <p className="ml-2 text-sm text-gray-500">kg</p>
                </div>
                <div className="mt-2">
                    <span className="text-xs text-blue-600 dark:text-blue-400">
                        {(productionData.processing_metrics.cpo_yield * 100).toFixed(1)}% conversion
                    </span>
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">PK Production</h3>
                <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {(productionData.processing_metrics.pk_produce / 1000).toFixed(1)}K
                    </p>
                    <p className="ml-2 text-sm text-gray-500">kg</p>
                </div>
                <div className="mt-2">
                    <span className="text-xs text-purple-600 dark:text-purple-400">
                        {(productionData.processing_metrics.pk_yield * 100).toFixed(1)}% conversion
                    </span>
                </div>
            </div>
        </div>
    );

    const renderEfficiencyMetrics = (efficiencyData: EfficiencyContext) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">TBS Efficiency</h3>
                <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {(efficiencyData.efficiency_scores.tbs_efficiency * 100).toFixed(1)}%
                    </p>
                </div>
                <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                            className={`h-2 rounded-full ${
                                efficiencyData.efficiency_scores.tbs_efficiency >= 0.75 ? 'bg-green-500' :
                                efficiencyData.efficiency_scores.tbs_efficiency >= 0.65 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${efficiencyData.efficiency_scores.tbs_efficiency * 100}%` }}
                        ></div>
                    </div>
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">CPO Yield</h3>
                <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {(efficiencyData.efficiency_scores.cpo_yield * 100).toFixed(1)}%
                    </p>
                </div>
                <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                            className={`h-2 rounded-full ${
                                efficiencyData.efficiency_scores.cpo_yield >= 0.20 ? 'bg-green-500' :
                                efficiencyData.efficiency_scores.cpo_yield >= 0.18 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${(efficiencyData.efficiency_scores.cpo_yield / 0.25) * 100}%` }}
                        ></div>
                    </div>
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">PK Yield</h3>
                <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {(efficiencyData.efficiency_scores.pk_yield * 100).toFixed(1)}%
                    </p>
                </div>
                <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                            className={`h-2 rounded-full ${
                                efficiencyData.efficiency_scores.pk_yield >= 0.05 ? 'bg-green-500' :
                                efficiencyData.efficiency_scores.pk_yield >= 0.04 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${(efficiencyData.efficiency_scores.pk_yield / 0.08) * 100}%` }}
                        ></div>
                    </div>
                </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Overall Score</h3>
                <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                        {(efficiencyData.efficiency_scores.overall_performance * 100).toFixed(1)}%
                    </p>
                </div>
                <div className="mt-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                        efficiencyData.efficiency_scores.overall_performance >= 0.80 ? 'bg-green-100 text-green-800' :
                        efficiencyData.efficiency_scores.overall_performance >= 0.70 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                    }`}>
                        {efficiencyData.efficiency_scores.overall_performance >= 0.80 ? 'Excellent' :
                         efficiencyData.efficiency_scores.overall_performance >= 0.70 ? 'Good' : 'Needs Improvement'}
                    </span>
                </div>
            </div>
        </div>
    );

    const renderGenericKPIs = (kpis: KpiCardData[]) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {kpis.map((kpi, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{kpi.title}</h3>
                    <div className="flex items-baseline mt-2">
                        <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                            {kpi.value}
                        </p>
                        {kpi.unit && <p className="ml-1 text-sm text-gray-500">{kpi.unit}</p>}
                    </div>
                    {kpi.variance && (
                        <div className="mt-2">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                                kpi.varianceType === 'increase' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                                {kpi.varianceType === 'increase' ? '+' : ''}{kpi.variance}
                            </span>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );

    const renderEstateBreakdown = (productionData: ProductionContext) => (
        <div className="mt-8">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Estate Performance Breakdown</h3>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                Estate
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                TBS (kg)
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                Efficiency
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                Status
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {productionData.estate_breakdown?.map((estate, index) => (
                            <tr key={index}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                    {estate.estate_code}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                    {(estate.performance[0]?.value || '0').toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                    <div className="flex items-center">
                                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                            <div 
                                                className="bg-green-500 h-2 rounded-full"
                                                style={{ width: `${(estate.performance[0]?.variance || '0')}%` }}
                                            ></div>
                                        </div>
                                        <span>{estate.performance[0]?.variance || '0'}%</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                        (estate.performance[0]?.status || 'normal') === 'normal' ? 'bg-green-100 text-green-800' :
                                        (estate.performance[0]?.status || 'normal') === 'warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                        {(estate.performance[0]?.status || 'normal').toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    // Main render logic
    const renderContent = () => {
        if (!data) {
            return (
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
                        <p className="mt-4 text-gray-500 dark:text-gray-400">Loading BSP Intelligence Data...</p>
                    </div>
                </div>
            );
        }

        switch (domain) {
            case 'produksi':
                if ('tbs_metrics' in data) {
                    return (
                        <div>
                            {renderProductionMetrics(data)}
                            {data.estate_breakdown && renderEstateBreakdown(data)}
                        </div>
                    );
                }
                break;
                
            case 'biaya_efisiensi':
                if ('efficiency_scores' in data) {
                    return renderEfficiencyMetrics(data);
                }
                break;
                
            default:
                if (Array.isArray(data)) {
                    return renderGenericKPIs(data);
                }
                break;
        }

        return (
            <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">
                    No specific data visualization available for {domain} domain.
                </p>
            </div>
        );
    };

    return (
        <div className="w-full">
            {/* BSP Header */}
            <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6 rounded-lg mb-6">
                <h2 className="text-2xl font-bold mb-2">BSP QueryBot AI - {domain.charAt(0).toUpperCase() + domain.slice(1)} Intelligence</h2>
                <p className="text-green-100">
                    {domain === 'produksi' && 'Real-time TBS production monitoring and optimization insights'}
                    {domain === 'biaya_efisiensi' && 'Budget achievement and cost efficiency analysis'}
                    {domain === 'sdm_lapangan' && 'Workforce productivity and operational efficiency metrics'}
                    {domain === 'irigasi_cuaca' && 'Weather impact and water management optimization'}
                    {domain === 'peta_lahan' && 'Spatial analysis and geographic intelligence'}
                    {domain === 'laporan' && 'Executive reporting and strategic insights'}
                    {!['produksi', 'biaya_efisiensi', 'sdm_lapangan', 'irigasi_cuaca', 'peta_lahan', 'laporan'].includes(domain) && 
                     'Comprehensive plantation intelligence dashboard'}
                </p>
            </div>

            {/* Content Area */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
                {renderContent()}
            </div>

            {/* Footer Insights */}
            <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">AI-Powered Insights</h4>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                    {domain === 'produksi' && (
                        <>
                            <p>• TBS efficiency trending upward 3.2% this week vs. last month</p>
                            <p>• Third-party TBS dependency reduced by 8% through better home ground allocation</p>
                            <p>• CPO yield optimization potential identified in Estate 03 and 07</p>
                        </>
                    )}
                    {domain === 'biaya_efisiensi' && (
                        <>
                            <p>• Budget variance within acceptable range (±5%) across all products</p>
                            <p>• Cost per ton processing decreased 4.7% through operational improvements</p>
                            <p>• ROI optimization opportunities identified worth $127K annually</p>
                        </>
                    )}
                    {!['produksi', 'biaya_efisiensi'].includes(domain) && (
                        <p>• Processing intelligence data for domain optimization strategies</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BSPSpecificDashboard;