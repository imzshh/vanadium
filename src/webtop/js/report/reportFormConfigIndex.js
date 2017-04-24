/**
 * Created by benyue.liu on 2017/4/19.
 */
import {getControlChartConfig} from './controlChart/ControlChartControlConfig';
import {getDimensionChartConfig} from './dimensionChart/DimensionChartControlConfig';
import {getHistogramChartConfig} from './histogramChart/HistogramChartControlConfig';
import {getImageConfig} from './image/ImageControlConfig';
import {getTendencyChartConfig} from './tendencyChart/TendencyChartControlConfig';
import {getTextConfig} from './text/TextControlConfig';

export function getFormConfig(lang,type) {
    if(!type){
        return null;
    }
    const config = {
        'controlChart': getControlChartConfig(lang),
        'dimensionChart': getDimensionChartConfig(lang),
        'histogramChart': getHistogramChartConfig(lang),
        'image': getImageConfig(lang),
        'tendencyChart': getTendencyChartConfig(lang),
        'text': getTextConfig(lang),
    };
    return config[type];
}