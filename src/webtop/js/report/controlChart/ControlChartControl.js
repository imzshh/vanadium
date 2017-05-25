/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ControlChart from './ControlChart';

class ControlChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,dimensionId,limit,timeFrom,timeTo,codes,controlChartModes,
            subGroupCapacity,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const controlParams = {dimensionId,limit,timeFrom,timeTo,codes,controlChartModes,subGroupCapacity};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <ControlChart componentState={componentState} params={controlParams} onLoaded={this.handleListenControlChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <ControlChart componentState={componentState} params={controlParams}/>
            </div>
        )
    }

    handleListenControlChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}
export default reduxUtility.connectComponent({
    component: ControlChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
