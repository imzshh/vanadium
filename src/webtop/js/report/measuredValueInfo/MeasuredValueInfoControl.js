/**
 * Created by benyue.liu on 2017/6/14.
 */
import React, {Component} from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';

class MeasuredValueInfoControl extends Component {

    render() {
        const {selected,dataSource,componentState,lang} = this.props;
        const {top,left,DataSourceName,dimensionId,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,zIndex};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        let currentDimension = null;
        if(DataSourceName && dataSource){
            dataSource.forEach(item => {
                const {data,name} = item;
                const {dimensions} = data || {};
                if(name == DataSourceName){
                    dimensions && dimensions.forEach(dimension => {
                        if(dimension.id == dimensionId){
                            currentDimension = dimension;
                        }
                    });
                }
            });
        }
        let actualValue = '';
        let deviationValue = '';
        let usValue = '';
        let lsValue = '';
        let barColor = webtopUtility.getGreenColor;
        let toleranceJson = {};
        const {code,metrics,tolerances} = currentDimension || {};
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
                if(chartUtility.isSpecToleranceSet(toleranceJson) && (toleranceJson.SpecLower > deviation || deviation > toleranceJson.SpecUpper)){
                    barColor = webtopUtility.getRedColor();
                }
                if(flag == 4 || flag == 8){
                    barColor = webtopUtility.getGrayColor();
                }
            }
        });
        return <div style={defaultStyle} className="v-measured-info-wrapper">
            <div className="v-measured-info" style={{backgroundColor: barColor}} onMouseDown={this.handleSelectMeasuredValueInfoComponent.bind(this)}>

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

    handleListenInfoLoaded(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectMeasuredValueInfoComponent(e){
        e = e || window.event;
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

export default reduxUtility.connectComponent({
    component: MeasuredValueInfoControl,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});