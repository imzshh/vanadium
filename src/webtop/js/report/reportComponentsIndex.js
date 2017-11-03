/**
 * Created by benyue.liu on 2017/6/21.
 */
import BoxPlotChartControl from './boxPlotChart/BoxPlotChartControl';
import ControlChartControl from './controlChart/ControlChartControl';
import CIIChartControl from './ciiChart/CIIChartControl';
import CpOrPpChartControl from './cpOrPpChart/CpOrPpChartControl';
import DimensionAttributeControl from './dimensionAttribute/DimensionAttributeControl';
import DimensionChartControl from './dimensionChart/DimensionChartControl';
import FMOutOfToleranceDistributionChartControl from './FMOutOfToleranceDistributionChart/FMOutOfToleranceDistributionChartControl';
import HistogramChartControl from './histogramChart/HistogramChartControl';
import ImageControl from './image/ImageControl';
import LineControl from './line/LineControl';
import VLineControl from './lineControl/VLineControl';
import MeasuredValueInfoControl from './measuredValueInfo/MeasuredValueInfoControl';
import PaginationControl from './pagination/PaginationControl';
import ParetoChartControl from './paretoChart/ParetoChartControl';
import PartSizeQualificationRateControl from './partSizeQualificationRate/PartSizeQualificationRateControl';
import ProductQualityReportControl from './productQualityReport/ProductQualityReportControl';
import QualificationRateChartControl from './qualificationRateChart/QualificationRateChartControl';
import SixSigmaChartControl from './sixSigmaChart/SixSigmaChartControl';
import SkeletonChartControl from './skeletonChart/SkeletonChartControl';
import TendencyChartControl from './tendencyChart/TendencyChartControl';
import TextControl from './text/TextControl';
import ThreeDimensionalDeviationVisualizationChartControl from './threeDimensionalDeviationVisualizationChart/ThreeDimensionalDeviationVisualizationChartControl';
import TidyDimensionChartControl from './tidyDimensionChart/TidyDimensionChartControl';

export default {
    'boxPlotChart': BoxPlotChartControl,
    'controlChart': ControlChartControl,
    'ciiChart': CIIChartControl,
    'cpOrPpChart': CpOrPpChartControl,
    'dimensionAttribute': DimensionAttributeControl,
    'dimensionChart': DimensionChartControl,
    'FMOutOfToleranceDistributionChart': FMOutOfToleranceDistributionChartControl,
    'histogramChart': HistogramChartControl,
    'image': ImageControl,
    // 'line': LineControl,
    'line': VLineControl,
    'measuredValueInfo': MeasuredValueInfoControl,
    'pagination': PaginationControl,
    'paretoChart': ParetoChartControl,
    'partSizeQualificationRate': PartSizeQualificationRateControl,
    'productQualityReport': ProductQualityReportControl,
    'qualificationRateChart': QualificationRateChartControl,
    'sixSigmaChart': SixSigmaChartControl,
    'skeletonChart': SkeletonChartControl,
    'tendencyChart': TendencyChartControl,
    'text': TextControl,
    'threeDimensionalDeviationVisualizationChart': ThreeDimensionalDeviationVisualizationChartControl,
    'tidyDimensionChart': TidyDimensionChartControl,
};