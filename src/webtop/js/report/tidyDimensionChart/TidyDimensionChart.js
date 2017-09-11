/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import { Modal } from "antd";
const confirm = Modal.confirm;

class DimensionChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false,
            isInput: false,
        }
    }

    render(){
        const { params, chartConfig, componentState, lang, dataSource, selected, dimensionsInfo } = this.props;
        const { isLoading, isInput } = this.state;
        const { dimensionName } = params || {};
        const { borderColor, borderWidth, borderType, isFunction, DataSourceName } = chartConfig || {};
        let borderStyle = {};
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            };
        }
        const { dimensions } = dataSource || {};
        let rangeValue = '-';
        let meanValue = '-';
        let partId = '';
        let titleStyle = null;
        let dimensionId = '';
        if(isFunction){
            borderStyle.backgroundColor = "#e0e0e0";
            titleStyle = {
                backgroundColor: "#80ffff"
            };
        }
        if(dimensions){
            const {statistic,id,code,name,modelId} = dimensions[0] || {};
            dimensionId = id;
            partId = modelId;
            const {range,average} = statistic || {};
            rangeValue = range ? range.toFixed(2) : '-';
            meanValue = average ? average.toFixed(2) : '-';
        }
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!DataSourceName){
            subTitle = lang.unBindDataSource;
        }
        if(!dimensionName){
            subTitle = lang.noSettingDimension;
        }
        let controlTwoClassName = 'v-dimension-control-two';
        if(selected && (!componentState || componentState == 'edit')){
            controlTwoClassName = "v-dimension-control-two v-cursor-move";
        }
        let dimensionNameHtml = dimensionName;
        if(isInput){
            dimensionNameHtml = <input className="v-dimension-control-input" value={dimensionName} 
                                    onBlur={this.handleSelectDimension.bind(this)}
                                    onChange={this.handleDimensionNameSetting.bind(this)}/>
        }
        if(componentState == 'view' || componentState == 'export'){
            dimensionNameHtml = dimensionName && <Link className="v-dimension-control-title" 
                                to={`parts/${partId}/points/${dimensionId}/tendency`} target="_blank">{dimensionName}</Link>;
        }

        return (
            <ul className={controlTwoClassName} style={borderStyle}>
                <li onDoubleClick={this.handleSwitchToInput.bind(this)} style={titleStyle}>{dimensionNameHtml}</li>
                <li>
                    <ul className="v-dimension-control-header">
                        <li>Range:{rangeValue}</li>
                        <li>Mean:{meanValue}</li>
                    </ul>
                </li>
                {
                    componentState == 'export' ?
                        <li>
                            <div ref="dimensionChart" className='v-report-chart'/>
                        </li> :
                        <li>
                            <LoadingControl title=" " isLoading={isLoading}/>
                            <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.dimensionChartNav} subTitle={subTitle}/>
                            <div ref="dimensionChart" className={chartClassName}/>
                        </li>
                }
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.dimensionChart);
        const {onLoaded,componentState,dataStatus,dataSource,chartConfig} = this.props;
        const {DataSourceName} = chartConfig || {};
        if(DataSourceName){
            if(dataStatus != null && dataStatus != 100){
                this.setDimensionChart();
                componentState  == "export" && onLoaded && onLoaded();
                return;
            }
        }else{
            componentState  == "export" && onLoaded && onLoaded();
        }
    }

    componentWillReceiveProps(nextProps,nextState){
        const {dataStatus} = nextProps;
        if(dataStatus != this.props.dataStatus){
            this.setState({
                isLoading: dataStatus == 100
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,params,dataSource,dataStatus,chartConfig,isMoving} = this.props;
        const {DataSourceName} = chartConfig || {};
        let isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextState.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        if(isUpdateChart){
            if(isMoving != nextProps.isMoving){
                this.myChart = echarts.init(this.refs.dimensionChart);
            }
            this.setDimensionChart();
        }
        this.myChart && this.myChart.resize();
        if(componentState == "export" && dataStatus != nextProps.dataStatus && dataStatus != 100){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectDimension(){
        const { dimensionsInfo, lang, onSure, params } = this.props;
        const { dimensionName } = params;
        if(dimensionsInfo && dimensionName){
            const dimension = dimensionsInfo.find(item => item.code == dimensionName);
            if(!dimension){
                confirm({
                    title: lang.noDimension
                });
                return;
            }
        }
    }

    handleSwitchToInput(){
        this.setState({
            isInput: !this.state.isInput
        });
    }

    handleDimensionNameSetting(e){
        const { onChange } = this.props;
        onChange && onChange(e.target.value);
    }

    setDimensionChart(){
        const {lang,params,dataSource,chartConfig,isMoving} = this.props;
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const option = chartUtility.setDimensionChart(dataSource,chartSet);
        let myChart = this.myChart;
        if(myChart){
            myChart.setOption(option);
        }
    }
}
export default reduxUtility.connectComponent({
    component: DimensionChart,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        
    ]
});