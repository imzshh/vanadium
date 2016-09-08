/**
 * Created by Administrator on 2016-7-20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Input,message} from 'antd';

import * as pointApi from '../apis/pointChartApi';

class PointChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointChartList: [],
            searchValue: null
        };
    }

    render(){
        const {lang} = this.props;
        const {reportId} = this.props.params;
        let url = this.getUrl();
        const {pointChartList,searchValue} = this.state;
        let list = [].concat(pointChartList),showList = [];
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
                <div className='v-pointchart-left-nav'>
                    <div className="v-pointChart-add-btn">
                        <Button onClick={this.handleNewAddDimensionChartClick.bind(this)}>{lang.newAdd}</Button>
                        <Button onClick={this.handleEditCurrentPointChart.bind(this)}>{lang.edit}</Button>
                    </div>
                    <div className="v-pointChart-add-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue}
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

    componentWillMount(){
        const {partId} = this.props.params;
        this.getPointsChartList(partId);
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        if(partId != this.props.params.partId){
            this.getPointsChartList(partId);
        }
    }

    handleEditCurrentPointChart(){
        const {reportId} = this.props.params;
        if(reportId){
            let url = this.getUrl() + `/pointChart/${reportId}/edit`;
            this.context.router.push(url);
        }
    }

    handleNewAddDimensionChartClick(){
        let url = this.getUrl() + `/pointChart/new`;
        this.context.router.push(url);
    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    getUrl(){
        const {shopId,partId,regionId} = this.props.params;
        let url = '';
        if(shopId){
            url = `/shops/${shopId}`;
        }
        if(partId){
            url = `/shops/${shopId}/parts/${partId}`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}`;
        }
        return url;
    }

    handleSelectMenuItem(e){
        let url = this.getUrl() + `/pointChart/${e.key}`;
        this.context.router.push(url);
    }

    getPointsChartList(partId){
        if(!partId){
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

    getPointsChartListRequest(options){
        pointApi.listPointsChart(options).then(({request,body}) => {
            const id = (body.reports)[0].id;
            this.routePush(id);
            this.setState({
                pointChartList: body.reports
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    routePush(id){
        const {routes} = this.props;
        const {reportId} = this.props.params;
        if(!reportId){
            let url = this.getUrl() + `/pointChart`;
            if(routes.length == 3){
                url = url + `/${id}`;
            }else if(routes.length == 4){
                let fourRoute = routes[3].path;
                if(fourRoute == 'new'){
                    url = url + '/new';
                }else{
                    url = url + `/${id}`;
                }
            }
            this.context.router.push(url);
        }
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