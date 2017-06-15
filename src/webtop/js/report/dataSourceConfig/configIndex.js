/**
 * Created by benyue.liu on 2017/5/22.
 */
import {getDimensionChartConfig} from './DimensionChartDataSourdeConfig';
import {getFMPassRateConfig} from './FMPassRateDataSourceConfig';
import {getTendencyChartConfig} from './TendencyChartDataSourceConfig';

export function getDataSourceConfig(lang,type) {
    if(!type){
        return null;
    }
    const config = {
        'dimensionChart': getDimensionChartConfig(lang),
        'partSizePassRate': getFMPassRateConfig(lang),
        'tendencyChart': getTendencyChartConfig(lang),
    };
    return config[type];
}