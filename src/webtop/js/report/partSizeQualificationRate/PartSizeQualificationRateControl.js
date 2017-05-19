/**
 * Created by benyue.liu on 2017/5/10.
 */
import React, {Component, PropTypes} from 'react';
import DateTime from '../../utilities/DateTime';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import PartSizeQualificationRateChart from './PartSizeQualificationRateChart';

class PartSizeQualificationRateControl extends Component {

    render() {
        const {component, zIndex,componentState,dataSource} = this.props;
        const {top,left,width,height,showFormatter,isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,codes,limit,dataSourceName} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const params = {isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,codes,limit};
        const config = {showFormatter};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <PartSizeQualificationRateChart componentState={componentState} componentId={component.id} params={params} chartConfig={config}
                                                dataSource={dataSource} dataSourceName={dataSourceName} onDataLoaded={this.handleListenChartMounted.bind(this)}
                                                onDataChange={this.handleGetDataSource.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <PartSizeQualificationRateChart componentState={componentState} componentId={component.id} params={params} chartConfig={config}
                                                dataSource={dataSource} dataSourceName={dataSourceName} onDataChange={this.handleGetDataSource.bind(this)}/>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleGetDataSource(dataSource){
        const {onDataChange} = this.props;
        onDataChange && onDataChange(dataSource);
    }

    handleSelectCurrentComponent() {
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});