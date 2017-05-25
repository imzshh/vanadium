/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import TendencyChart from './TendencyChart';

class TendencyChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,zIndex,dimensionId,timeFrom,timeTo,limit,
            chartType,valueType,isShowNullValue} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const params = {dimensionId,timeFrom,timeTo,limit};
        const config = {chartType,valueType,isShowNullValue};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <TendencyChart componentState={componentState} params={params} chartConfig={config}
                               onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <TendencyChart componentState={componentState} params={params} chartConfig={config}/>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }


    handleSelectCurrentComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}
export default reduxUtility.connectComponent({
    component: TendencyChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});