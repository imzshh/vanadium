/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Input} from 'antd';

import * as api from '../apis/fixtureChartApi';
import CanvasGlineChart from '../components/CanvasGlineChart';
import FixtureSummariesTable from '../components/FixtureSummariesTable';
import NewAddStationChartBox from '../components/NewAddStationChartBox';

class StationFixturesReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportList: null,
            reportData: null,
            addStationReport: false,
            editStationReport: false,
            fixtureSummaries: null,
            searchValue: null
        };
    }

    render(){
        const {lang} = this.props;
        const {reportList,reportData,fixtureSummaries,searchValue,addStationReport,editStationReport} = this.state;
        const {stationReportId,stationId} = this.props.params;
        let showList = [],reportObj = null;
        if(reportList){
            let list = [].concat(reportList);
            list.forEach(item => {
                if(stationReportId == item.id){
                    reportObj = item;
                }
                if(searchValue){
                    let name = (item.name).toUpperCase();
                    let valueUp = searchValue.toUpperCase();
                    if(name.indexOf(valueUp) != -1 || stationReportId == item.id){
                        showList.push(item);
                    }
                }else{
                    showList.push(item);
                }
            });
        }
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        let lineOptions = [],tableOptions = [],imgHtml = '';
        let leftNavStyle = 'v-hide-div',leftNavNoData = 'v-no-data-prompt';
        if(reportList && reportList.length != 0){
            leftNavStyle = '';
            leftNavNoData = 'v-hide-div';
        }
        let chartHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if(addStationReport){
            chartHtml = <NewAddStationChartBox key={1} stationId={stationId} onChange={this.handleNewAddOrEditStationChartChange.bind(this)}/>;
        }else if(editStationReport){
            if(reportData){
                chartHtml = <NewAddStationChartBox key={2} stationId={stationId} data={reportData} onChange={this.handleNewAddOrEditStationChartChange.bind(this)}/>;
            }
        }else if(!addStationReport && !editStationReport){
            if(reportData && fixtureSummaries){
                let components = reportData.detail.components;
                if(components){
                    components.forEach(component => {
                        if(component.componentType == 'FixtureStatusInfo'){
                            let tableStyle = {
                                position: 'absolute',
                                top: component.top,
                                left: component.left,
                                width: component.width,
                                height: component.height
                            };
                            let fixtureSummary = this.getFixtureSummary(component.componentConfig.fixtureId,fixtureSummaries);
                            let tableHtml = <FixtureSummariesTable key={component.id} style={tableStyle} fixtureSummary={fixtureSummary}
                                                                   onClick={this.handleViewFixtureMessage.bind(this)}/>;
                            tableOptions.push(tableHtml);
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
                                top: component.top,
                                left: component.left,
                                width: component.width,
                                height: component.height
                            };
                            let lineHtml = <CanvasGlineChart key={component.id} style={lineStyle} data={component.componentConfig}/>;
                            lineOptions.push(lineHtml);
                        }
                    });
                    chartHtml = <div>
                        {tableOptions}
                        {imgHtml}
                        {lineOptions}
                    </div>;
                }
            }
        }

        return(
            <div>
                <div className='v-fixture-chart-left-nav'>
                    <div className="v-station-chart-add-btn">
                        <Button onClick={this.handleNewAddStationsChartClick.bind(this)}>{lang.newAdd}</Button>
                        <Button onClick={this.handleEditStationsChartClick.bind(this)}>{lang.edit}</Button>
                    </div>
                    <div className="v-station-chart-search-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue}
                               onChange={this.handleSearchChanged.bind(this)}/>
                    </div>
                    <div className="v-station-chart-report-list">
                        <div className={leftNavNoData}>{lang.noData}</div>
                        <div className={leftNavStyle}>
                            <Menu selectedKeys={[stationReportId + '']} onClick={this.handleSelectReportId.bind(this)}>
                                {loopMenu(showList)}
                            </Menu>
                        </div>
                    </div>
                </div>
                <div className='v-fixture-chart-content'>
                    {chartHtml}
                </div>
            </div>
        )
    }

    componentDidMount(){
        const {stationId,stationReportId} = this.props.params;
        if(stationId) {
            this.getFixtureReportList(stationId);
        }
        if(stationReportId){
            this.getFixtureReportData(stationReportId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {stationId,stationReportId} = nextProps.params;
        if(stationId != this.props.params.stationId && stationId){
            this.getFixtureReportList(stationId);
        }
        if(stationReportId != this.props.params.stationReportId && stationReportId){
            this.getFixtureReportData(stationReportId);
        }
    }

    handleNewAddOrEditStationChartChange(){
        const {stationId} = this.props.params;
        if(stationId) {
            this.getFixtureReportList(stationId);
        }
    }

    handleNewAddStationsChartClick(){
        this.setState({
            addStationReport: true,
            editStationReport: false
        });
    }

    handleEditStationsChartClick(){
        this.setState({
            addStationReport: false,
            editStationReport: true
        });
    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleViewFixtureMessage(fixtureId){
        if(fixtureId){
            const {shopId,stationId} = this.props.params;
            let url = `/shops/${shopId}/stations/${stationId}/fixtures/${fixtureId}/calibrations`;
            this.context.router.push(url);
        }
    }

    getFixtureSummary(fixtureId,fixtureSummaries){
        let fixtureSummary = null;
        if(fixtureSummaries){
            fixtureSummaries.forEach(item => {
                if(fixtureId == item.id){
                    fixtureSummary = item;
                }
            });
        }
        return fixtureSummary;
    }

    getFixtrueIds(components){
        let fixtrueIds = [];
        if(components){
            components.forEach(component => {
                if(component.componentType == 'FixtureStatusInfo'){
                    if(component.componentConfig.fixtureId || component.componentConfig.fixtureId == 0){
                        fixtrueIds.push(component.componentConfig.fixtureId);
                    }
                }
            });
        }
        return fixtrueIds;
    }

    handleSelectReportId(e){
        this.handleReportIdChange(e.key);
        this.setState({
            addStationReport: false,
            editStationReport: false
        });
    }

    handleReportIdChange(reportId){
        const {stationReportId,shopId,stationId} = this.props.params;
        if(stationReportId != reportId){
            let url = `/shops/${shopId}/stations/${stationId}/stationFixturesReport/${reportId}`;
            this.context.router.push(url);
        }
    }

    getFixtureReportList(stationId){
        let options = {
            targetType: 'station',
            targetId: stationId,
            category: 'StationFixturesReport'
        };
        api.getFixtureReport(options).then(({request,body}) => {
            let reportList = body.reports;
            if(reportList && reportList.length){
                let id = reportList[0].id;
                const {stationReportId,shopId,stationId} = this.props.params;
                if(!stationReportId){
                    let url = `/shops/${shopId}/stations/${stationId}/stationFixturesReport/${id}`;
                    this.context.router.push(url);
                }
            }
            this.setState({
                reportList: body.reports
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }
    
    getFixtureReportData(id){
        let fixtureIds = null;
        api.getReport(id).then(({request,body}) => {
            let reportData = body.report;
            if(reportData.detail){
                fixtureIds = this.getFixtrueIds(reportData.detail.components);
            }
            this.setState({
                reportData: body.report
            });
        }).then(() => {
            if(fixtureIds){
                this.getFixtureSummaries(fixtureIds);
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getFixtureSummaries(fixtureIds){
        let options = {
            fixtureIds: fixtureIds
        };
        api.getFixtureSummaries(options).then(({request,body}) => {
            this.setState({
                fixtureSummaries: body.fixtureSummaries
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

StationFixturesReportPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: StationFixturesReportPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});