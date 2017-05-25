/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import SixSigmaChart from './SixSigmaChart';

class SixSigmaChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,zIndex,partId,timeFrom,timeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject,showFormatter} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const sixSigmaParams = {partId,timeFrom,timeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject};
        const chartConfig = {showFormatter};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <SixSigmaChart componentState={componentState} params={sixSigmaParams} chartConfig={chartConfig}
                               onLoaded={this.handleListenSixSigmaChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <SixSigmaChart componentState={componentState} params={sixSigmaParams} chartConfig={chartConfig}/>
            </div>
        )
    }

    handleListenSixSigmaChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}
export default reduxUtility.connectComponent({
    component: SixSigmaChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});