/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import CpOrPpChart from './CpOrPpChart';

class CpOrPpChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,partId,timeFrom,timeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject,showFormatter,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const cpOrPpParams = {partId,timeFrom,timeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject};
        const chartConfig = {showFormatter};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <CpOrPpChart componentState={componentState} params={cpOrPpParams} chartConfig={chartConfig}
                             onLoaded={this.handleListenCpOrPpChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <CpOrPpChart componentState={componentState} params={cpOrPpParams} chartConfig={chartConfig}/>
            </div>
        )
    }

    handleListenCpOrPpChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        const {component,index,onSet} = this.props;
        onSet && onSet(e,component,index);
    }
}
export default reduxUtility.connectComponent({
    component: CpOrPpChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
