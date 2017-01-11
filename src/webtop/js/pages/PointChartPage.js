/**
 * Created by Administrator on 2016-7-20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Menu,Button,Input,message,Modal} from 'antd';
const confirm = Modal.confirm;
import * as reportApi from '../apis/reportApi';

class PointChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            searchValue: null
        };
    }

    render(){
        const {lang,dimensionsReports,parts,appState} = this.props;
        const {reportId,partId} = this.props.params;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const {permission} = webtopUtility.getPartPermissionsByPartId(parts,partId);
        let hasTemplateManagement = false,leftNavStyle = "v-point-chart-only-view";
        if(isAdmin || (permission && permission["TemplateManagement"])){
            hasTemplateManagement = true;
            leftNavStyle = "v-pointchart-left-nav";
        }
        const {searchValue} = this.state;
        let list = [].concat(dimensionsReports),showList = [];
        list.forEach(item => {
            if(searchValue){
                let name = (item.name).toUpperCase();
                let valueUp = searchValue.toUpperCase();
                if(name.indexOf(valueUp) != -1 || reportId == item.id){
                    showList.push(item);
                }
            }else{
                showList.push(item);
            }
        });
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        return (
            <div className='v-page-content'>
                <div className={leftNavStyle}>
                    {
                        hasTemplateManagement ?
                            <div className="v-pointChart-btn">
                                <div className="v-toolbar">
                                    <Button onClick={this.handleNewAddDimensionChartClick.bind(this)}>{lang.newAdd}</Button>
                                    <Button onClick={this.handleEditCurrentPointChart.bind(this)}>{lang.edit}</Button>
                                    <Button onClick={this.handleDeleteCurrentReport.bind(this)}>{lang.delete}</Button>
                                </div>
                            </div> : ""
                    }
                    <div className="v-pointChart-search-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue} className="v-input-no-left-right-border"
                               onChange={this.handleSearchChanged.bind(this)}/>
                    </div>
                    <div className="v-pointChart-point-list">
                        <Menu selectedKeys={[reportId + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                            {loopMenu(showList)}
                        </Menu>
                    </div>
                </div>
                {this.props.children}
            </div>
        )
    }

    componentDidMount(){
        this.getPointsChartList();
    }

    // componentWillReceiveProps(nextProps){
    //     const {dimensionsReports,routes} = nextProps;
    //     const oldReports = this.props.dimensionsReports;
    //     if(dimensionsReports != oldReports){
    //         if(dimensionsReports && oldReports && dimensionsReports.length < oldReports.length){
    //             const url = this.getUrl(nextProps) + `/pointChart`;
    //             this.context.router.push(url);
    //         }else{
    //             if(dimensionsReports && dimensionsReports.length){
    //                 this.routePush(dimensionsReports[0].id,nextProps);
    //             }
    //         }
    //     }
    // }

    componentDidUpdate(nextProps,nextState){
        const {dimensionsReports,routes} = this.props;
        const {partId,reportId} = this.props.params;
        if(partId != nextProps.params.partId){
            this.getPointsChartList();
        }
        const oldReports = nextProps.dimensionsReports;
        if(dimensionsReports != oldReports){
            if(dimensionsReports && dimensionsReports.length){
                if(oldReports && dimensionsReports.length < oldReports.length){
                    const url = this.getUrl(this.props) + `/pointChart`;
                    this.context.router.push(url);
                }else{
                    if(!reportId){
                        if(routes.length == 4 && routes[3].path == 'new'){
                            return;
                        }
                        this.routePush(dimensionsReports[0].id,this.props);
                    }
                }
            }else{
                this.routePush('',this.props);
            }
        }
    }

    handleEditCurrentPointChart(){
        const {reportId} = this.props.params;
        if(reportId){
            let url = this.getUrl(this.props) + `/pointChart/${reportId}/edit`;
            this.context.router.push(url);
        }
    }

    handleNewAddDimensionChartClick(){
        let url = this.getUrl(this.props) + `/pointChart/new`;
        this.context.router.push(url);
    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleDeleteCurrentReport(){
        const {reportId} = this.props.params;
        const {lang} = this.props;
        if(!reportId){
            message.error(lang.noSelectedPointChart);
            return;
        }
        confirm({
            title: lang.sureDeleteCurrentPointChart,
            onOk:() => {
                reportApi.deleteReportById(reportId).then(({request,body}) => {
                    this.getPointsChartList();
                }).catch(err => {
                    this.props.setError(err);
                });
            },
            onCancel:() => {},
        });
    }

    getUrl(nowProps){
        const {partId,regionId} = nowProps.params;
        let url = '/parts';
        if(partId){
            url = url + `/${partId}`;
        }
        if(regionId){
            url = url + `/regions/${regionId}`;
        }
        return url;
    }

    handleSelectMenuItem(e){
        let url = this.getUrl(this.props) + `/pointChart/${e.key}`;
        this.context.router.push(url);
    }

    getPointsChartList(){
        const {lang,listDimensionsReportsRequest} = this.props;
        const {partId} = this.props.params;
        if(!partId){

            message.error(lang.noSelectedPart);
            return;
        }
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'ProductStatusReport'
        };
        listDimensionsReportsRequest(options);
    }

    routePush(id,nowProps){
        const {routes} = nowProps;
        const {reportId} = nowProps.params;
        let url = this.getUrl(nowProps) + `/pointChart`;
        if(routes.length == 3){
            if(id){
                url = url + `/${id}`;
            }
        }else if(routes.length == 4){
            let fourRoute = routes[3].path;
            if(fourRoute == 'new'){
                url = url + '/new';
            }else{
                if(id){
                    url = url + `/${id}`;
                }
            }
        }
        this.context.router.push(url);
    }
}

PointChartPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PointChartPage,
    stateProps: [
        'lang',
        'appState',
        'parts',
        'dimensionsReports'
    ],
    actionProps: [
        'setError',
        'listDimensionsReportsRequest'
    ]
});