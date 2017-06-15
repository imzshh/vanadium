/**
 * Created by benyue.liu on 2017/6/15.
 */
import React, {Component} from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';

class MeasuredValueInfo extends Component {

    render() {
        const {dataSource,config,lang} = this.props;
        let actualValue = '';
        let deviationValue = '';
        let usValue = '';
        let lsValue = '';
        let barColor = webtopUtility.getGrayColor();
        let toleranceJson = {};
        const {code,metrics,tolerances} = dataSource || {};
        tolerances && tolerances.forEach(tolerance => {
            toleranceJson[tolerance.code] = tolerance.value;
            if(tolerance.code == 'SpecLower'){
                lsValue = tolerance.value;
            }
            if(tolerance.code == 'SpecUpper'){
                usValue = tolerance.value;
            }
        });
        metrics && metrics.forEach(metric => {
            const {flag,actual,deviation} = metric;
            actualValue = actual;
            deviationValue = deviation;
            if(flag == 1 || flag == 4 || flag == 8){
                if(chartUtility.isSpecToleranceSet(toleranceJson) && (toleranceJson.SpecLower <= deviation && deviation <= toleranceJson.SpecUpper)){
                    barColor = webtopUtility.getGreenColor();
                }
                if(chartUtility.isSpecToleranceSet(toleranceJson) && (toleranceJson.SpecLower > deviation || deviation > toleranceJson.SpecUpper)){
                    barColor = webtopUtility.getRedColor();
                }
                if(flag == 4 || flag == 8){
                    barColor = webtopUtility.getGrayColor();
                }
            }
        });
        const {labelType,position,isShowLabelName} = config || {};
        let labelName = '';
        let labelValue = '';
        let labelClassName = 'v-hide-div';
        if(position == 'top' || !position){
            labelClassName = 'v-measured-info-top-label v-measured-info-label';
        }else if(position == 'left'){
            labelClassName = 'v-measured-info-left-label v-measured-info-label';
        }else if(position == 'right'){
            labelClassName = 'v-measured-info-right-label v-measured-info-label';
        }else if(position == 'bottom'){
            labelClassName = 'v-measured-info-bottom-label v-measured-info-label';
        }
        if(labelType == 'noDisplay'){
            labelClassName = 'v-hide-div';
        }else if(labelType == 'actual'){
            labelName = lang.actual ? lang.actual + '：' : '';
            labelValue = actualValue;
        }else if(labelType == 'deviation'){
            labelName = lang.deviation ? lang.deviation + '：' : '';
            labelValue = deviationValue;
        }
        if(!isShowLabelName){
            labelName = '';
        }
        return <div className="v-measured-info-wrapper">
            <div className={labelClassName}>
                {labelName}{labelValue}
            </div>
            <div className="v-measured-info" style={{backgroundColor: barColor}}>

            </div>
            <div className="v-measured-info-modal">
                <ul className="v-measured-info-list">
                    <li>{lang.dimension}：{code}</li>
                    <li>{lang.actual}：{actualValue}</li>
                    <li>{lang.deviation}：{deviationValue}</li>
                    <li>us：{usValue}</li>
                    <li>ls：{lsValue}</li>
                </ul>
            </div>
        </div>
    }

    componentDidMount(){
        const {componentState,dataSource,onLoaded} = this.props;
        if(componentState == 'export' && dataSource){
            onLoaded && onLoaded();
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {params,componentState,dataSource,onLoaded} = this.props;
        const {DataSourceName} = params || {};
        if(DataSourceName){
            if(dataSource != nextProps.dataSource && componentState == 'export'){
                onLoaded && onLoaded();
            }
        }
    }
}

export default reduxUtility.connectComponent({
    component: MeasuredValueInfo,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});