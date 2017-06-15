/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import TendencyChart from './TendencyChart';

class TendencyChartControl extends Component {

    render(){
        const {component,selected,componentState,dataSource} = this.props;
        const {top,left,width,height,zIndex,dimensionId,timeFrom,timeTo,limit,codes,
            chartType,valueType,isShowNullValue,DataSourceName} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        let zoomClassName = 'v-hide-div';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            zoomClassName = '';
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const params = {dimensionId,timeFrom,timeTo,limit,codes,DataSourceName};
        const config = {chartType,valueType,isShowNullValue};
        let metricSet = null;
        if(DataSourceName && dataSource){
            dataSource.forEach(item => {
                const {data,name} = item;
                const {dimensions} = data || {};
                if(name == DataSourceName){
                    let dimensionsList = [];
                    dimensions && dimensions.forEach(dimension => {
                        if(dimension.id == dimensionId){
                            dimensionsList.push(dimension);
                        }
                    });
                    metricSet = {dimensions:dimensionsList};
                }
            });
        }
        console.log(111,DataSourceName,dataSource);
        if(componentState == 'export'){
            return <div className='v-report-component' style={defaultStyle}>
                <TendencyChart componentState={componentState} params={params} chartConfig={config} dataSource={metricSet}
                               onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} >
                <div className="v-report-chart" onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <TendencyChart componentState={componentState} params={params} chartConfig={config} dataSource={metricSet}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTendencyChartComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTendencyChartComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTendencyChartComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTendencyChartComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTendencyChartComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTendencyChartComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTendencyChartComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTendencyChartComponent(e,'se',defaultStyle)}></div>
                </div>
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

    handleZoomTendencyChartComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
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