/**
 * Created by Administrator on 2016/6/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Menu, message} from 'antd';

import FeatureTree from '../components/FeatureTree'

class PointsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isUrlChange: false
        }
    }

    render(){
        const {lang,routes} = this.props;
        const {isUrlChange} = this.state;
        const {regionId,pointId,partId} = this.props.params;
        let selectedKey = 'tendency',current = '';
        let url = this.getPointsUrl();
        if(pointId && !isNaN(parseInt(pointId))){
            url = url + `${pointId}/`;
            current = pointId;
        }else{
            message.error(lang.pleaseSelectPoints);
        }
        if(routes[3]){
            selectedKey = routes[3].path;
        }
        let model = this.getModel();

        return (
            <div className='v-points-content'>
                <div className='v-points-left-nav'>
                    <div className='v-position-title'>
                        {lang.pointMessage}
                    </div>
                    <FeatureTree lang={lang} current={current} isUrlChange={isUrlChange}
                                 regionId={regionId} pointId={pointId}
                                 model={model} partId={partId}
                                 onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}>
                    </FeatureTree>
                </div>
                <div className='v-points-chart-nav'>
                    <Menu className='v-points-top-list' selectedKeys={[selectedKey]} mode='horizontal'>
                        <Menu.Item key='tendency'><Link to={url + 'tendency'}>{lang.tendencyChart}</Link></Menu.Item>
                        <Menu.Item key='controlChart'><Link to={url + 'controlChart'}>{lang.controlChart}</Link></Menu.Item>
                        <Menu.Item key='histogram'><Link to={url + 'histogram'}>{lang.histogramChart}</Link></Menu.Item>
                    </Menu>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {routes,params,models} = this.props;
        if(routes && routes.length == 2){
            let url = this.getPointsUrl() + 'tendency';
            this.context.router.push(url);
        }
    }

    componentWillReceiveProps(nextProps) {
        let isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
             this.setState({
                 isUrlChange: true
             });
        }
        if(nextProps.params.partId != this.props.params.partId ||
                nextProps.models !== this.props.models) {
            const {partId} = nextProps.params;
            const {models} = nextProps;
            if(partId && !isNaN(parseInt(partId))){
                const model = models.getById(partId);
                if(model){
                    const features = model.get('features');
                    if(!features){
                        this.props.getModelDetailRequest({modelId:partId});
                    }
                }
            }
        }
    }

    getModel(){
        const {partId} = this.props.params;
        if(partId && !isNaN(parseInt(partId))){
            const {models} = this.props;
            const model = models.getById(partId);
            return model;
        }
        return null;
    }

    handleFeatureSelect(key){
        if(!key || !key.length){
            return;
        }
        let array = key[0].split("_");
        if(array[0] != "dimension"){
            return;
        }
        const {routes} = this.props;
        const {pointId} = this.props.params;
        let url = this.getPointsUrl();
        url = url + `${array[1]}`;
        let path = '';
        if(pointId && isNaN(parseInt(pointId))){
            path = pointId;
        }
        if(routes[3]){
            path = routes[3].path;
        }
        if(path){
            url = url + `/` + path;
        }
        this.context.router.push(url);
    }

    getPointsUrl(){
        const {shopId,partId,regionId} = this.props.params;
        let url = `/shops/${shopId}/parts/`;
        if(partId){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        url = url + 'points/';
        return url;
    }
}

PointsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PointsPage,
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
