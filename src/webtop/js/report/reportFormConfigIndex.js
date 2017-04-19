/**
 * Created by benyue.liu on 2017/4/19.
 */
import {getControlChartConfig} from './controlChart/ControlChartControlConfig';
import {getHistogramChartConfig} from './histogramChart/HistogramChartControlConfig';
import {getImageConfig} from './image/ImageControlConfig';

export function getFormConfig(lang,type) {
    if(!type){
        return null;
    }
    const config = {
        'controlChart': getControlChartConfig(lang),
        'histogramChart': getHistogramChartConfig(lang),
        'image': getImageConfig(lang)
    };
    return config[type];
}