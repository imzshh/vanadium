/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Input} from 'antd';

import * as api from '../apis/fixtureChartApi';

class StationFixturesReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportList: null,
            searchValue: null
        };
        this.fixturesListRequestFlag = true;
    }

    render(){
        const {lang} = this.props;
        const {reportList,searchValue} = this.state;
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
        let leftNavStyle = 'v-hide-div',leftNavNoData = 'v-no-data-prompt';
        if(reportList && reportList.length != 0){
            leftNavStyle = '';
            leftNavNoData = 'v-hide-div';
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
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentDidMount(){
        const {stationId} = this.props.params;
        if(stationId) {
            this.getFixtureReportList(stationId);
        }
    }

    componentWillReceiveProps(nextProps){
        const {stationId} = nextProps.params;
        if(stationId != this.props.params.stationId && stationId){
            this.getFixtureReportList(stationId);
        }
    }

    handleNewAddStationsChartClick(){
        const {shopId,stationId} = this.props.params;
        let url = `/shops/${shopId}/stations/${stationId}/stationFixturesReport/new`;
        this.context.router.push(url);
    }

    handleEditStationsChartClick(){
        const {shopId,stationId,stationReportId} = this.props.params;
        if(stationReportId){
            let url = `/shops/${shopId}/stations/${stationId}/stationFixturesReport/${stationReportId}/edit`;
            this.context.router.push(url);
        }
    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleSelectReportId(e){
        this.handleReportIdChange(e.key);
    }

    handleReportIdChange(reportId){
        const {stationReportId,shopId,stationId} = this.props.params;
        if(stationReportId != reportId){
            let url = `/shops/${shopId}/stations/${stationId}/stationFixturesReport/${reportId}`;
            this.context.router.push(url);
        }
    }

    getFixtureReportList(stationId){
        if(!this.fixturesListRequestFlag){
            return;
        }
        let options = {
            targetType: 'station',
            targetId: stationId,
            category: 'StationFixturesReport'
        };
        this.fixturesListRequestFlag = false;
        api.getFixtureReport(options).then(({request,body}) => {
            this.fixturesListRequestFlag = true;
            let reportList = body.reports;
            if(reportList && reportList.length){
                let id = reportList[0].id;
                this.routePush(id);
            }
            this.setState({
                reportList: body.reports
            });
        }).catch(err => {
            this.fixturesListRequestFlag = true;
            this.props.setError(err);
        });
    }

    routePush(reportId){
        const {routes} = this.props;
        const {stationReportId,shopId,stationId} = this.props.params;
        if(!stationReportId){
            let url = `/shops/${shopId}/stations/${stationId}/stationFixturesReport`;
            if(routes.length == 3){
                url = url + `/${reportId}`;
            }else if(routes.length == 4){
                let fourRoute = routes[3].path;
                if(fourRoute == 'new'){
                    url = url + '/new';
                }else{
                    url = url + `/${reportId}`;
                }
            }
            this.context.router.push(url);
        }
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