/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import ReactDOM from 'react-dom';
import {Link} from 'react-router';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';

import DefaultContentPromptControl from '../DefaultContentPromptControl';
import FontSizeControl from '../FontSizeControl';
import DimensionBarChart from './DimensionBarChart';
import LoadingControl from '../LoadingControl';
import { Modal } from "antd";
const confirm = Modal.confirm;

class DimensionChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false,
            isInput: false,
            isExistDimension: null
        }
    }

    render(){
        const { params, chartConfig, componentState, lang, dataSource, selected, dimensionsInfo, isMoving } = this.props;

        if(componentState == 'archived'){
            return null;
        }

        const { isLoading, isInput, isExistDimension } = this.state;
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
        let specUpper = '-';
        let specLower = '-';
        let partId = '';
        let titleStyle = {
            position: 'relative'
        };
        let dimensionId = '';
        if(isFunction){
            borderStyle.backgroundColor = "#e0e0e0";
            titleStyle = {
                position: 'relative',
                backgroundColor: "#80ffff"
            };
        }
        if(dimensions){
            const {statistic,tolerances,id,code,name,modelId} = dimensions[0] || {};
            dimensionId = id;
            partId = modelId;
            const {range,average} = statistic || {};
            let toleranceJson =  {};
            if(tolerances){
                tolerances.forEach(item => {
                    toleranceJson[item.code] = item.value;
                });
            }
            rangeValue = range ? range.toFixed(2) : '-';
            meanValue = average ? average.toFixed(2) : '-';
            specUpper = toleranceJson.SpecUpper != null ? toleranceJson.SpecUpper > 0 ? '+' + toleranceJson.SpecUpper : toleranceJson.SpecUpper : '-';
            specLower = toleranceJson.SpecLower != null ? toleranceJson.SpecLower > 0 ? '+' + toleranceJson.SpecLower : toleranceJson.SpecLower : '-';
        }
        const chartClassName = isLoading || !dataSource || !dimensions[0] ? 'v-hide-div' : 'v-relative-container';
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
            dimensionNameHtml = <input ref="input" className="v-dimension-control-input" value={dimensionName} 
                                    onFocus={this.handleFocus.bind(this)}
                                    onBlur={this.handleBulr.bind(this)}
                                    onChange={this.handleDimensionNameSetting.bind(this)}/>
        }
        if(componentState == 'view' || componentState == 'export'){
            dimensionNameHtml = dimensionName && <Link className="v-dimension-control-title" 
                                to={`parts/${partId}/points/${dimensionId}/tendency`} target="_blank">{dimensionName}</Link>;
        }
       
        dimensionNameHtml = <FontSizeControl size={9}>{dimensionNameHtml}</FontSizeControl>

        return (
            <ul className={controlTwoClassName} style={borderStyle}>
                <li onDoubleClick={this.handleSwitchToInput.bind(this)} style={titleStyle}>{dimensionNameHtml}</li>
                <li>
                    <ul className="v-dimension-control-header">
                        <li>
                            <FontSizeControl size={8}><div className="v-dimension-control-header-item">Range:{rangeValue}</div></FontSizeControl>
                        </li>
                        <li>
                            <FontSizeControl size={8}><div className="v-dimension-control-header-item">Mean:{meanValue}</div></FontSizeControl>
                        </li>
                    </ul>
                </li>
                {
                    componentState == 'export' ?
                        <li>
                            <div className='v-relative-container'>
                                <div className="v-tidy-dimension-tol-container">
                                    <FontSizeControl size={6}>
                                        <div className="v-tidy-dimension-tol">Tol:{specUpper}\{specLower}</div>
                                    </FontSizeControl>
                                </div>
                                  <div className="v-tidy-dimension-chart">
                                        <DimensionBarChart dataSource={dataSource} isTooltip={!isMoving} />
                                </div> 
                            </div>
                        </li> :
                        <li>
                            {
                                isLoading ? <LoadingControl title=" " isLoading={isLoading}/> :
                                <DefaultContentPromptControl isShow={!dataSource || !dimensions[0]} title={lang.noDimension} 
                                    subTitle={subTitle} style={{color: webtopUtility.getRedColor()}}/>
                            }
                            <div className={chartClassName}>
                                <div className="v-tidy-dimension-tol-container">
                                    <FontSizeControl size={6}>
                                        <div className="v-tidy-dimension-tol">Tol:{specUpper}\{specLower}</div>
                                    </FontSizeControl>
                                </div>
                                  <div className="v-tidy-dimension-chart">
                                        <DimensionBarChart dataSource={dataSource} isTooltip={!isMoving} />
                                </div> 
                            </div>
                        </li>
                }
            </ul>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {onLoaded,componentState,dataStatus,dataSource,chartConfig} = this.props;
        const {DataSourceName} = chartConfig || {};
        this.setLoadDataTimeout();
        if(DataSourceName){
            if(dataStatus != 100){
                if(componentState == "archived" || componentState  == "export"){
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        }else{
            if(componentState == "archived" || componentState  == "export"){
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    componentWillReceiveProps(nextProps,nextState){
        const {dataStatus,componentState} = nextProps;
        if(componentState != "archived" && dataStatus != this.props.dataStatus){
            this.setState({
                isLoading: dataStatus == 100
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,params,dataSource,dataStatus,chartConfig,isMoving} = this.props;
        const {DataSourceName} = chartConfig || {};
        if(componentState == "export" || componentState == "archived"){
            if(dataStatus != nextProps.dataStatus && dataStatus != 100){
                if(this.isRenderedComponent){
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setLoadDataTimeout(){
        const { onLoaded, componentState } = this.props;
        if(componentState == "export" || componentState == "archived"){
            const timeout = rendererUtility.getRenderComponentTimeout();
            this.removeLoadDataTimeout();
            this.isRenderedComponent = false;
            this.loadDataTimeout = setTimeout(() => {
                this.isRenderedComponent = true;
                onLoaded && onLoaded();
            },timeout);
        }
    }

    removeLoadDataTimeout(){
        this.loadDataTimeout && clearTimeout(this.loadDataTimeout);
    }

    handleSwitchToInput(){
        const {componentState} = this.props;
        if(componentState == 'export' || componentState == 'view'){
            return;
        }
        const isInput = !this.state.isInput;
        this.setState({
            isInput: isInput
        },() => {
            if(!isInput){
                return;
            }
            const $input = ReactDOM.findDOMNode(this.refs.input);
            $input && $input.focus();
        });
    }

    handleFocus(e){
        e.stopPropagation();
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleBulr(e){
        this.setState({
            isInput: false
        },() => {
            const { onBlur } = this.props;
            onBlur && onBlur(e);
        });
    }

    handleDimensionNameSetting(e){
        e.stopPropagation();
        const { onChange } = this.props;
        onChange && onChange(e.target.value);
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