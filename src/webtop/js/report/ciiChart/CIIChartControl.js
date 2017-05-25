/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import CIIChart from './CIIChart';

class CIIChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,partId,timeFrom,timeTo,statisticPeriodType,targetLineValue,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {
            position: 'absolute',
            top: top,
            left: left,
            width: width,
            height: height,
            zIndex: zIndex
        };
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const params = {partId,timeFrom,timeTo,statisticPeriodType};
        const config = {targetLineValue};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <CIIChart componentState={componentState} params={params} chartConfig={config}
                          onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <CIIChart componentState={componentState} params={params} chartConfig={config}/>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        const {onSet,index,component} = this.props;
        onSet && onSet(e,component,index);
    }
}
export default reduxUtility.connectComponent({
    component: CIIChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
