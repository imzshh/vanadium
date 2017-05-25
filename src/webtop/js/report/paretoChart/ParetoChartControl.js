/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ParetoChart from './ParetoChart';

class ParetoChartControl extends Component {

    render(){
        const {component,zIndex,componentState} = this.props;
        const {top,left,width,height,partId,timeFrom,timeTo,codes,limit,orderByDesc,displayLine,baseLineSet} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const paretoParams = {partId,timeFrom,timeTo,codes,limit,orderByDesc,displayLine,baseLineSet};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <ParetoChart componentState={componentState} params={paretoParams} onLoaded={this.handleListenParetoChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <ParetoChart componentState={componentState} params={paretoParams}/>
            </div>
        )
    }

    handleListenParetoChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}
export default reduxUtility.connectComponent({
    component: ParetoChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});