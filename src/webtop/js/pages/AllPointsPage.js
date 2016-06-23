/**
 * Created by Administrator on 2016/6/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Menu, message} from 'antd';

import FeatureTree from '../components/FeatureTree'

class AllPointsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            menuId: 'pointMessage'
        }
    }

    render(){
        const {lang,models,routes} = this.props;
        const {shopId,partId,regionId} = this.props.params;
        const {menuId} = this.state;
        let url = `/shops/${shopId}/parts/`;
        if(partId){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        if(routes){
            url = url + routes[2].path + '/';
        }
        let childrenHtml = '';
        if(menuId == 'pointMessage'){
            childrenHtml = <ul className='v-points-top-list'>
                <li><Link to=''>总览</Link></li>
                <li><Link to={url + 'histogram'}>{lang.histogramChart}</Link></li>
                <li><Link to={url + 'controlChart'}>{lang.controlChart}</Link></li>
                <li><Link to={url + 'tendency'}>{lang.tendencyChart}</Link></li>
            </ul>
        }

        return (
            <div className='v-points-content'>
                <div className='v-points-left-nav'>
                    <PointsManagement lang={lang} models={models} url={url} partId={partId} regionId={regionId} onMenuId={this.getLeftMenuId.bind(this)}></PointsManagement>
                </div>
                <div className='v-points-chart-nav'>
                    {childrenHtml}
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps) {
        const {partId} = this.props.params;
        if(!partId){
            return;
        }
        const {models} = nextProps;
        const model = models.getById(partId);
        if(!model){
            return;
        }
        const features = model.get('features');
        if (!features) {
            this.props.getModelDetailRequest({modelId:partId});
        }
    }

    getLeftMenuId(menuId){
        this.setState({
            menuId: menuId
        });
    }
}

class PointsManagement extends Component {

    constructor(props){
        super(props);
        this.state = {
            current: "pointMessage"
        }
    }

    render(){
        const {lang,models,partId,regionId,url} = this.props;
        const {current} = this.state;
        let regions = null,features = null;
        if(models && partId && !isNaN(parseInt(partId))){
            let model = models.getById(partId);
            if(model){
                regions = model.get('regions');
                features = model.get('features');
            }
        }
        let leftNavHtml = '';
        if(current == 'pointMessage'){
            leftNavHtml = <FeatureTree lang={lang}
                                       selectedRegionId={regionId}
                                       regions={regions}
                                       features={features}
                                       onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}></FeatureTree>
        }else if(current == 'pointManagement'){
            leftNavHtml = <Menu className='v-points-left-menu'>
                <Menu.Item><Link to={url + 'monitoringManagement'}>{lang.pointMessageManagement}</Link></Menu.Item>
                <Menu.Item><Link to={url}>{lang.deletedMonitoring}</Link></Menu.Item>
                <Menu.Item><Link to={url}>{lang.pointRegionMenagement}</Link></Menu.Item>
                <Menu.Item><Link to={url}>{lang.recordPointsMessage}</Link></Menu.Item>
                <Menu.Item><Link to={url + 'dataExporting'}>{lang.dataExporting}</Link></Menu.Item>
            </Menu>;
        }

        return (
            <div >
                <div className='v-position-menu'>
                    <Menu mode="horizontal" selectedKeys={[this.state.current]} onClick={this.handleMenuClick.bind(this)}>
                        <Menu.Item key='pointMessage'>{lang.pointMessage}</Menu.Item>
                        <Menu.Item key='pointManagement'>{lang.monitoringManagement}</Menu.Item>
                    </Menu>
                </div>
                {leftNavHtml}
            </div>
        )
    }

    handleMenuClick(e){
        this.setState({
            current: e.key
        });
        if(this.props.onMenuId){
            this.props.onMenuId(e.key);
        }
    }

    handleFeatureSelect(){

    }
}

export default reduxUtility.connectComponent({
    component: AllPointsPage,
    stateProps: [
        'models',
        'features',
        'regions',
        'lang'
    ],
    actionProps: [
        'getModelDetailRequest'
    ]
});
