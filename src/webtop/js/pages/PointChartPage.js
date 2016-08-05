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
import StatisticParamsModal from '../components/StatisticParamsModal';
import TurnPageSetModal from '../components/TurnPageSetModal';
import RefreshSetModal from '../components/RefreshSetModal';

class PointChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointChartList: [],
            sampleSetModalVisible: false,
            statisticParamsVisible: false,
            turnPageSetModalVisible: false,
            refreshSetModalVisible: false,
            components: [],
            statisticParams: [],
            pointIds: null,
            chartType: 'bar',
            autoTurnPage: false,
            turnPageTimeInterval: 15,
            autoRefresh: false,
            refreshTimeInterval: 15,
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
        const {reportId} = this.props.params;
        let url = this.getUrl();
        const {pointChartList,components,chartType,sampleSetModalVisible,sampleSetData,metricSet,isShowNullValue,settings,statisticParams,
            statisticParamsVisible,turnPageSetModalVisible,autoTurnPage,turnPageTimeInterval,refreshSetModalVisible,autoRefresh,refreshTimeInterval} = this.state;
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        let chartOptions = [],imgHtml = '',lineOptions = [];
        if(components){
            let referStyle = null;
            components.forEach(component => {
                if(component.componentType == 'PartPicture'){
                    referStyle = {
                        left: component.left,
                        top: component.top
                    };
                }
            });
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
                    let position = [0,0];
                    if(referStyle){
                        if(component.top > referStyle.top){
                            if(component.left > referStyle.left){
                                position = [-230,-200];
                            }else{
                                position = [200,-200];
                            }
                        }else{
                            if(component.left > referStyle.left){
                                position = [-230,200];
                            }else{
                                position = [200,200];
                            }
                        }
                    }
                    let pointId = component.componentConfig.pointId;
                    let statistic = component.componentConfig.statisticsParams;
                    if(statisticParams && statisticParams.length){
                        statistic = statisticParams;
                    }
                    let chartHtml = <PointDetailsChart position={position} key={component.id} pointId={pointId} style={styleObj} chartType={chartType} settings={settings} statisticParams={statistic}
                                                        url={url} isShowNullValue={isShowNullValue} animation={false} data={metricSet}></PointDetailsChart>;
                    chartOptions.push(chartHtml);
                }else if(component.componentType == 'PartPicture'){
                    let imgUrl = "data:image/jpg;base64," + component.componentConfig.imageData;
                    let imgStyle = {
                        position: 'absolute',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height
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
            <div className='v-page-content'>
                <div className='v-pointchart-left-nav'>
                    <Menu selectedKeys={[reportId + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                        {loopMenu(pointChartList)}
                    </Menu>
                </div>
                <div className='v-pointchart-content-top-tool'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handlePageUp.bind(this)}>{lang.previousPage}</Button>
                        <Button onClick={this.handlePageDown.bind(this)}>{lang.nextPage}</Button>
                        <Button onClick={this.handleShowTurnPageSetModal.bind(this)}>{lang.turnPageSet}</Button>
                        <Button onClick={this.handleShowRefreshSetModal.bind(this)}>{lang.refreshSet}</Button>
                        <Button onClick={this.handleShowSampleSetModal.bind(this)}>{lang.sampleSet}</Button>
                        <Button onClick={this.handleShowStatisticParamsModal.bind(this)}>{lang.statisticParams}</Button>
                        <Button onClick={this.handleChartSwitchClick.bind(this)}>{lang.chartSwitch}</Button>
                        <Checkbox style={{display:'inline-block',marginLeft:'8px'}} defaultChecked={isShowNullValue}
                                  onChange={this.handleShowNullValueChanged.bind(this)}>{lang.isShowNullValue}</Checkbox>
                        <SamplesSettingModal title={lang.changeSamplesSetting} data={sampleSetData} visible={sampleSetModalVisible} showContent={false}
                                             onQuery={this.getSampleSetFormData.bind(this)} onDisplay={this.handleHideSampleSetModal.bind(this)}></SamplesSettingModal>
                        <StatisticParamsModal visible={statisticParamsVisible} onIsShowModal={this.handleShowOrHideStatisticParamsModal.bind(this)}
                                            data={statisticParams} onChange={this.handleGetTableSelectedValue.bind(this)}></StatisticParamsModal>
                        <TurnPageSetModal visible={turnPageSetModalVisible} isAuto={autoTurnPage} second={turnPageTimeInterval}
                                          onIsShowModal={this.handleShowOrHideTurnPageSetModal.bind(this)} onChange={this.handleGetTurnPageSetChangeValue.bind(this)}></TurnPageSetModal>
                        <RefreshSetModal visible={refreshSetModalVisible} isAuto={autoRefresh} second={refreshTimeInterval}
                                          onIsShowModal={this.handleShowOrHideRefreshSettModal.bind(this)} onChange={this.handleGetRefreshSetChangeValue.bind(this)}></RefreshSetModal>
                    </div>
                </div>
                <div className="v-pointchart-content-chart">
                    {chartOptions}
                    {imgHtml}
                    {lineOptions}
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleSetData: data
            });
        }
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            let isShowNullValue = pageParams.isShowNullValue;
            if(isShowNullValue == undefined){
                isShowNullValue = true;
            }
            this.setState({
                chartType: pageParams.chartType || 'bar',
                autoTurnPage: pageParams.autoTurnPage || false,
                turnPageTimeInterval: pageParams.turnPageTimeInterval || 15,
                isShowNullValue: isShowNullValue,
                autoRefresh: pageParams.autoRefresh || false,
                refreshTimeInterval: pageParams.refreshTimeInterval || 15,
                pointIds: pageParams.pointIds,
                pointChartList: pageParams.pointChartList || []
            });
        }
        const {partId,reportId} = this.props.params;
        if(reportId && !isNaN(parseInt(reportId))){
            let url = this.getUrl() + `/pointChart/${reportId}`;
            this.context.router.push(url);
        }
        this.getPointsChartList(partId);
        this.getSettingsAppRequest();
    }

    componentDidMount(){
        const {pointIds,sampleSetData,autoTurnPage,turnPageTimeInterval,autoRefresh,refreshTimeInterval} = this.state;
        const {reportId} = this.props.params;
        if(reportId && !isNaN(parseInt(reportId))){
            this.getPointsChartDataRequest(reportId);
            if(autoTurnPage){
                this.turnPageByAuto(autoTurnPage,turnPageTimeInterval);
            }
        }
        this.getMetricSetDataRequest(sampleSetData,pointIds);
        if(autoRefresh){
            this.refreshPageByAuto(autoRefresh,refreshTimeInterval);
        }
    }

    componentWillUpdate(nextProps,nextState){
        const {reportId,partId} = nextProps.params;
        const {autoTurnPage,turnPageTimeInterval} = nextState;
        if(reportId != this.props.params.reportId){
            if(reportId && !isNaN(parseInt(reportId))){
                this.getPointsChartDataRequest(reportId);
                if(autoTurnPage){
                    this.turnPageByAuto(autoTurnPage,turnPageTimeInterval);
                }
            }
        }
        if(partId != this.props.params.partId){
            this.getPointsChartList(partId);
            this.setState({
                components: [],
                pointIds: null
            });
        }
    }

    componentWillUnmount(){
        if(this.autoRefreshFlag){
            clearInterval(this.autoRefreshFlag);
        }
        if(this.autoTurnPageFlag){
            clearInterval(this.autoTurnPageFlag);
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

    handlePageUp(){
        this.handleAutoTurnPage('up');
    }

    handlePageDown(){
        this.handleAutoTurnPage('down');
    }

    handleAutoTurnPage(turnPage){
        const {pointChartList} = this.state;
        const {reportId} = this.props.params;
        let pageNum = 0;
        if(pointChartList){
            let listLength = pointChartList.length;
            pointChartList.forEach((list,index) => {
                if(list.id == reportId){
                    pageNum = index;
                }
            });
            let key = pointChartList[0].id;
            if(pageNum < listLength - 1){
                if(turnPage == 'up'){
                    if(pageNum <= 0){
                        key = pointChartList[listLength - 1].id;
                    }else{
                        key = pointChartList[pageNum - 1].id;
                    }
                }else if(turnPage == 'down'){
                    key = pointChartList[pageNum + 1].id;
                }
            }
            let url = this.getUrl() + `/pointChart/${key}`;
            this.context.router.push(url);
        }
    }

    handleShowTurnPageSetModal(){
        this.setState({
            turnPageSetModalVisible: true
        });
    }

    handleShowOrHideTurnPageSetModal(visible){
        this.setState({
            turnPageSetModalVisible: visible
        });
    }

    handleGetTurnPageSetChangeValue(values){
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.autoTurnPage = values.isAuto;
            pageParams.turnPageTimeInterval = values.second;
        }else{
            pageParams = {
                autoTurnPage: values.isAuto,
                turnPageTimeInterval: values.second
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
        if(!values.isAuto && this.autoTurnPageFlag){
            clearInterval(this.autoTurnPageFlag);
        }
        this.turnPageByAuto(values.isAuto,values.second);
    }

    turnPageByAuto(isAuto,second){
        if(isAuto && !this.autoTurnPageFlag){
            let autoTurnPageTime = parseInt(second,10) * 1000;
            this.autoTurnPageFlag = setInterval(() => this.handleAutoTurnPage('down'),autoTurnPageTime);
        }
    }

    handleShowRefreshSetModal(){
        this.setState({
            refreshSetModalVisible: true
        });
    }

    handleShowOrHideRefreshSettModal(visible){
        this.setState({
            refreshSetModalVisible: visible
        });
    }

    handleGetRefreshSetChangeValue(values){
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.autoRefresh = values.isAuto;
            pageParams.refreshTimeInterval = values.second;
        }else{
            pageParams = {
                autoRefresh: values.isAuto,
                refreshTimeInterval: values.second
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
        if(!values.isAuto && this.autoRefreshFlag){
            clearInterval(this.autoRefreshFlag);
        }
        this.refreshPageByAuto(values.isAuto,values.second);
    }

    refreshPageByAuto(isAuto,second){
        const {sampleSetData,pointIds} = this.state;
        if(isAuto && !this.autoRefreshFlag){
            let autoRefreshTime = parseInt(second, 10) * 1000;
            this.autoRefreshFlag = setInterval(()=> this.getMetricSetDataRequest(sampleSetData,pointIds),autoRefreshTime);
        }
    }

    handleShowStatisticParamsModal(){
        this.setState({
            statisticParamsVisible: true
        });
    }

    handleShowOrHideStatisticParamsModal(visible){
        this.setState({
            statisticParamsVisible: visible
        });
    }

    handleGetTableSelectedValue(keys){
        this.setState({
            statisticParams: keys
        });
    }

    handleShowNullValueChanged(e) {
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.isShowNullValue = e.target.checked;
        }else{
            pageParams = {
                isShowNullValue: e.target.checked
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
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
        let pageParams = webtop.getLocalStorageItem('pointChartPage');
        if(pageParams){
            pageParams = webtop.jsonParse(pageParams);
            pageParams.chartType = type;
        }else{
            pageParams = {
                chartType: type
            };
        }
        webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
        this.setState({
            chartType: type
        });
    }

    handleSelectMenuItem(e){
        let url = this.getUrl() + `/pointChart/${e.key}`;
        this.context.router.push(url);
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
            let pageParams = webtop.getLocalStorageItem('pointChartPage');
            if(pageParams){
                pageParams = webtop.jsonParse(pageParams);
                pageParams.pointChartList = body.reports;
            }else{
                pageParams = {
                    pointChartList: body.reports
                };
            }
            const {reportId} = this.props.params;
            if(!reportId || isNaN(parseInt(reportId))){
                if((body.reports)[0]){
                    let url = this.getUrl() + `/pointChart/${(body.reports)[0].id}`;
                    this.context.router.push(url);
                }
            }
            webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
            this.setState({
                pointChartList: body.reports
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getPointsChartDataRequest(reportId){
        let pointIds = null;
        pointApi.getReport(reportId).then(({request,body}) => {
            if(body.report.detail){
                let components = body.report.detail.components;
                pointIds = this.getPointIds(components);
                let pageParams = webtop.getLocalStorageItem('pointChartPage');
                if(pageParams){
                    pageParams = webtop.jsonParse(pageParams);
                    pageParams.pointIds = pointIds;
                }else{
                    pageParams = {
                        pointIds: pointIds
                    };
                }
                webtop.setLocalStorageItem('pointChartPage',JSON.stringify(pageParams));
                this.setState({
                    components: body.report.detail.components,
                    pointIds: pointIds
                });
            }
        }).then(() => {
            if(pointIds){
                const {sampleSetData} = this.state;
                this.getMetricSetDataRequest(sampleSetData,pointIds);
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