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
        const {component,selected,componentState,dataSource} = this.props;
        const {top,left,width,height,zIndex,showFormatter,isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,codes,limit,DataSourceName} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        let zoomClassName = 'v-hide-div';
        if (selected) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: 100});
            zoomClassName = '';
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const params = {isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,codes,limit,DataSourceName};
        const config = {showFormatter};
        let qualificationRateData = null;
        if(DataSourceName){
            dataSource && dataSource.forEach(item => {
                const {data,name} = item;
                if(name == DataSourceName){
                    qualificationRateData = data || [];
                }
            });
        }
        if(componentState == 'export'){
            return <div className='v-report-component' style={defaultStyle}>
                <PartSizeQualificationRateChart componentState={componentState} componentId={component.id} params={params} chartConfig={config}
                                                dataSource={qualificationRateData} onDataLoaded={this.handleListenChartMounted.bind(this)}
                                                onDataChange={this.handleGetDataSource.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-edit-report-component" onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <PartSizeQualificationRateChart componentState={componentState} params={params} chartConfig={config} dataSource={qualificationRateData}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'se',defaultStyle)}></div>
                </div>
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

    handleSelectCurrentComponent(e) {
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }

    handleZoomPartSizePassRateComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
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