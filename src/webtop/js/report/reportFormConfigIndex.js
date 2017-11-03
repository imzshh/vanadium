/**
 * Created by benyue.liu on 2017/4/19.
 */
import {getBoxPlotChartConfig} from './boxPlotChart/BoxPlotChartConfig';
import {getControlChartConfig} from './controlChart/ControlChartControlConfig';
import {getCIIChartConfig} from './ciiChart/CIIChartControlConfig';
import {getCpOrPpChartConfig} from './cpOrPpChart/CpOrPpChartControlConfig';
import {getDimensionAttributeConfig} from './dimensionAttribute/DimensionAttributeControlConfig';
import {getDimensionChartConfig} from './dimensionChart/DimensionChartControlConfig';
import {getFMOutOfToleranceDistributionChartConfig} from './FMOutOfToleranceDistributionChart/FMOutOfToleranceDistributionChartControlConfig';
import {getHistogramChartConfig} from './histogramChart/HistogramChartControlConfig';
import {getImageConfig} from './image/ImageControlConfig';
import {getLineConfig} from './line/LineControlConfig';
import {getVLineConfig} from './lineControl/VLineControlConfig';
import {getMeasuredValueInfoConfig} from './measuredValueInfo/MeasuredValueInfoControlConfig';
import {getPaginationConfig} from './pagination/PaginationControlConfig';
import {getParetoChartConfig} from './paretoChart/ParetoChartControlConfig';
import {getPartSizeQualificationRateChartConfig} from './partSizeQualificationRate/PartSizeQualificationRateControlConfig';
import {getProductQualityReportConfig} from './productQualityReport/ProductQualityReportControlConfig';
import {getQualificationRateChartConfig} from './qualificationRateChart/QualificationRateChartControlConfig';
import {getSixSigmaChartConfig} from './sixSigmaChart/SixSigmaChartControlConfig';
import {getSkeletonChartConfig} from './skeletonChart/SkeletonChartControlConfig';
import {getTendencyChartConfig} from './tendencyChart/TendencyChartControlConfig';
import {getTextConfig} from './text/TextControlConfig';
import {getThreeDimensionalDeviationVisualizationChartConfig} from './threeDimensionalDeviationVisualizationChart/ThreeDimensionalDeviationVisualizationChartConfig';
import {getTidyDimensionChartConfig} from './tidyDimensionChart/TidyDimensionChartControlConfig';

export function getFormConfig(lang,type) {
    if(!type){
        return null;
    }
    const config = {
        'boxPlotChart': getBoxPlotChartConfig(lang),
        'controlChart': getControlChartConfig(lang),
        'ciiChart': getCIIChartConfig(lang),
        'cpOrPpChart': getCpOrPpChartConfig(lang),
        'dimensionAttribute': getDimensionAttributeConfig(lang),
        'dimensionChart': getDimensionChartConfig(lang),
        'FMOutOfToleranceDistributionChart': getFMOutOfToleranceDistributionChartConfig(lang),
        'histogramChart': getHistogramChartConfig(lang),
        'image': getImageConfig(lang),
        // 'line': getLineConfig(lang),
        'line': getVLineConfig(lang),
        'measuredValueInfo': getMeasuredValueInfoConfig(lang),
        'pagination': getPaginationConfig(lang),
        'paretoChart': getParetoChartConfig(lang),
        'partSizeQualificationRate': getPartSizeQualificationRateChartConfig(lang),
        'productQualityReport': getProductQualityReportConfig(lang),
        'qualificationRateChart': getQualificationRateChartConfig(lang),
        'sixSigmaChart': getSixSigmaChartConfig(lang),
        'skeletonChart': getSkeletonChartConfig(lang),
        'tendencyChart': getTendencyChartConfig(lang),
        'text': getTextConfig(lang),
        'threeDimensionalDeviationVisualizationChart': getThreeDimensionalDeviationVisualizationChartConfig(lang),
        'tidyDimensionChart': getTidyDimensionChartConfig(lang),
    };
    return config[type];
}