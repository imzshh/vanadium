/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import QualificationRateChart from './QualificationRateChart';

class QualificationRateChartControl extends Component {

    render() {
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,zIndex,partId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit,showFormatter} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        if (selected) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: 100});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const passRateParams = {partId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit};
        const chartConfig = {showFormatter};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <QualificationRateChart componentState={componentState} params={passRateParams} chartConfig={chartConfig}
                                        onLoaded={this.handleListenPassRateChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <QualificationRateChart componentState={componentState} params={passRateParams} chartConfig={chartConfig}/>
            </div>
        )
    }

    handleListenPassRateChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e) {
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRateChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});