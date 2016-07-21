/**
 * Created by Administrator on 2016-7-20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Menu,Button,Checkbox,message} from 'antd';

import * as pointApi from '../apis/pointChartApi';

import PointDetailsChart from '../components/PointDetailsChart';
import SamplesSettingModal from '../components/SamplesSettingModal';
import CanvasGlineChart from '../components/CanvasGlineChart';

class PointChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointChartList: [],
            sampleSetModalVisible: false,
            current: null,
            components: [],
            pointIds: null,
            chartType: 'bar',
            settings: null,
            metricSet: null,
            isShowNullValue: true,
            sampleSetData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        }
    }

    render(){
        const {lang,setError} = this.props;
        let url = this.getUrl();
        const {pointChartList,current,components,chartType,sampleSetModalVisible,sampleSetData,metricSet,isShowNullValue,settings} = this.state;
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        let chartOptions = [],imgHtml = '',lineOptions = [];
        if(components){
            components.forEach(component => {
                if(component.componentType == 'PointStatusInfo'){
                    let styleObj = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        border: '1px solid rgba(0, 0, 0, 0.2)'
                    };
                    let pointId = component.componentConfig.pointId;
                    let chartHtml = <PointDetailsChart key={component.id} pointId={pointId} style={styleObj} chartType={chartType} settings={settings}
                                                        url={url} isShowNullValue={isShowNullValue} animation={false} data={metricSet}></PointDetailsChart>
                    chartOptions.push(chartHtml);
                }else if(component.componentType == 'PartPicture'){
                    let imgUrl = "data:data:image/jpg;base64," + component.componentConfig.imageData;
                    let imgStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                    };
                    imgHtml = <img key={component.id} src={imgUrl} alt="" style={imgStyle}/>;
                }else if(component.componentType == 'Line'){
                    let lineStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height
                    };
                    let lineHtml = <CanvasGlineChart key={component.id} style={lineStyle} data={component.componentConfig}></CanvasGlineChart>;
                    lineOptions.push(lineHtml);
                }
            });
        }
        return (
            <div className='v-points-content'>
                <div className='v-pointchart-left-nav'>
                    <Menu selectedKeys={[current]} onClick={this.handleSelectMenuItem.bind(this)}>
                        {loopMenu(pointChartList)}
                    </Menu>
                </div>
                <div className='v-pointchart-right-content'>
                    <div className='v-pointchart-content-top-tool'>
                        <div className='v-toolbar'>
                            <Button onClick={this.handleShowSampleSetModal.bind(this)}>{lang.sampleSet}</Button>
                            <Button>{lang.statisticParams}</Button>
                            <Button onClick={this.handleChartSwitchClick.bind(this)}>{lang.chartSwitch}</Button>
                            <Checkbox style={{display:'inline-block',marginLeft:'8px'}} defaultChecked={isShowNullValue}
                                      onChange={this.handleShowNullValueChanged.bind(this)}>{lang.isShowNullValue}</Checkbox>
                            <SamplesSettingModal title={lang.changeSamplesSetting} data={sampleSetData} visible={sampleSetModalVisible} showContent={false}
                                                 onQuery={this.getSampleSetFormData.bind(this)} onDisplay={this.handleHideSampleSetModal.bind(this)}></SamplesSettingModal>
                        </div>
                    </div>
                    <div className='v-pointchart-content-chart'>
                        {chartOptions}
                        {imgHtml}
                        {lineOptions}
                    </div>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleSetData: data
            });
        }
        const {partId} = this.props.params;
        this.getPointsChartList(partId);
        this.getSettingsAppRequest();
    }

    componentWillUpdate(nextProps,nextState){
        const {pointIds,sampleSetData} = nextState;
        if(pointIds != this.state.pointIds){
            this.getMetricSetDataRequest(sampleSetData,pointIds);
        }
    }

    getUrl(){
        const {shopId,partId,regionId} = this.props.params;
        let url = '';
        if(shopId && !isNaN(parseInt(shopId))){
            url = `/shops/${shopId}`;
        }
        if(partId && !isNaN(parseInt(partId))){
            url = `/shops/${shopId}/parts/${partId}`;
        }
        if(regionId && !isNaN(parseInt(regionId))){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}`;
        }
        return url;
    }

    handleShowNullValueChanged(e) {
        this.setState({
            isShowNullValue: e.target.checked
        });
    }

    handleShowSampleSetModal(){
        this.setState({
            sampleSetModalVisible: true
        });
    }

    handleHideSampleSetModal(visible){
        this.setState({
            sampleSetModalVisible: visible
        });
    }

    getSampleSetFormData(values){
        const {pointIds} = this.state;
        this.setState({
            sampleSetData: values
        });
        this.getMetricSetDataRequest(values,pointIds);
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleChartSwitchClick(){
        const {chartType} = this.state;
        let type = 'bar';
        if(chartType == 'bar'){
            type = 'line';
        }else if(chartType == 'line'){
            type = 'bar';
        }
        this.setState({
            chartType: type
        });
    }

    handleSelectMenuItem(e){
        this.getPointsChartDataRequest(e.key);
        this.setState({
            current: e.key
        });
    }

    getPointsChartList(partId){
        if(!partId || isNaN(parseInt(partId))){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        let options = {
            targetType: 'part',
            targetId: partId,
            category: 'ProductStatusReport'
        };
        this.getPointsChartListRequest(options);
    }

    getPointIds(components){
        let pointIds = [];
        if(components){
            components.forEach(component => {
                if(component.componentType == 'PointStatusInfo'){
                    if(component.componentConfig.pointId || component.componentConfig.pointId == 0){
                        pointIds.push(component.componentConfig.pointId);
                    }
                }
            });
        }
        return pointIds;
    }

    getPointsChartListRequest(options){
        pointApi.listPointsChart(options).then(({request,body}) => {
            this.setState({
                pointChartList: body.reports
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getPointsChartDataRequest(reportId){
        pointApi.getReport(reportId).then(({request,body}) => {
            if(body.report.detail){
                let components = body.report.detail.components;
                let pointIds = this.getPointIds(components);
                this.setState({
                    components: body.report.detail.components,
                    pointIds: pointIds
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getMetricSetDataRequest(sample,pointIds){
        const {lang} = this.props;
        if(!pointIds || !pointIds.length){
            message.error(lang.noPointSelect);
            return;
        }
        let options = {
            timeFrom: sample.timeFrom,
            timeTo: sample.timeTo,
            codes: sample.codes,
            limit: sample.limit,
            dimensionIds: pointIds,
            includeDimensionStatistic: true
        };
        pointApi.getMetricSet(options).then(({request,body}) => {
            this.setState({
                metricSet: body.metricSet
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getSettingsAppRequest(){
        pointApi.listSettingsApp().then(({request,body}) => {
            this.setState({
                settings: body.settings
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

PointChartPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PointChartPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});