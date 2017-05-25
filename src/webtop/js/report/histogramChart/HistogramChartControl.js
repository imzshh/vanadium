/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import HistogramChart from './HistogramChart';


class HistogramChartControl extends Component {

    render() {
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,dimensionId,timeFrom,timeTo,limit,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        if (selected) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: 100});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const params = {dimensionId,timeFrom,timeTo,limit};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <HistogramChart componentState={componentState} params={params} onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <HistogramChart componentState={componentState} params={params}/>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e) {
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

export default reduxUtility.connectComponent({
    component: HistogramChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});