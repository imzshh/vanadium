/**
 * Created by Administrator on 2016/6/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Menu, message} from 'antd';

import FeatureTree from '../components/FeatureTree'

class PointsDetailsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isUrlChange: false
        };
        this.getModelRequestFlag = true;
    }


    render(){
        const {lang,routes,groups,appState} = this.props;
        const {isUrlChange} = this.state;
        const {regionId,pointId,partId} = this.props.params;
        let selectedKey = 'tendency';
        let url = this.getPartsUrl() + 'points/';
        if(pointId){
            url = url + `${pointId}/`;
        }
        if(routes.length == 3){
            selectedKey = '';
        }else if(routes.length == 4){
            selectedKey = routes[3].path;
        }
        let model = this.getModel();
        const navList = webtop.getPointsSubNav({appState,groups,partId,url,lang}),menuItem = [];
        if(navList && navList.length){
            navList.forEach(item => {
                menuItem.push(<Menu.Item key={item.name}><Link to={item.url}>{item.label}</Link></Menu.Item>);
            });
        }
        const dimensionPageUrl = this.getPartsUrl() + `partSetting/monitoringManagement`;
        return (
            <div className='v-points-content'>
                <div className='v-points-left-nav'>
                    <div className='v-position-title'>
                        <span className="v-dimension-title">{lang.pointMessage}</span>
                        <span className="v-link-dimension"><Link to={dimensionPageUrl}>{lang.managements}</Link></span>
                    </div>
                    <FeatureTree lang={lang} isUrlChange={isUrlChange}
                                 regionId={regionId} pointId={pointId}
                                 model={model} partId={partId}
                                 onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}>
                    </FeatureTree>
                </div>
                <div className='v-points-chart-nav'>
                    <Menu className='v-points-top-list' selectedKeys={[selectedKey]} mode='horizontal'>
                        {menuItem}
                    </Menu>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps) {
        const {params,models} = nextProps;
        let isUpdate = params.partId != this.props.params.partId ||
            params.regionId != this.props.params.regionId;
        if(isUpdate){
             this.setState({
                 isUrlChange: true
             });
        }
        if(params.partId != this.props.params.partId){
            this.getModelRequestFlag = true;
        }
        const {partId} = params;
        if(partId){
            const model = models.getById(partId);
            if(model){
                const dimensions = model.get('dimensions');
                if(!dimensions && this.getModelRequestFlag){
                    this.props.getModelDetailRequest({modelId:partId});
                    this.getModelRequestFlag = false;
                }
            }
        }
    }

    getModel(){
        const {partId} = this.props.params;
        if(partId){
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
        const {appState,routes,groups,params,lang} = this.props;
        let url = this.getPartsUrl() + `points/${array[1]}/`;
        const navList = webtop.getPointsSubNav({appState,groups,partId:params.partId,url,lang})
        if(routes.length == 3){
            if(navList && navList.length){
                url = navList[0].url;
            }
        }else if(routes.length == 4){
            url = url + `${routes[3].path}`;
        }
        this.context.router.push(url);
    }

    getPartsUrl(){
        const {shopId,partId,regionId} = this.props.params;
        let url = `/shops/${shopId}/parts/`;
        if(partId){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        return url;
    }
}

PointsDetailsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PointsDetailsPage,
    stateProps: [
        'models',
        'groups',
        'appState',
        'dimensions',
        'lang'
    ],
    actionProps: [
        'getModelDetailRequest'
    ]
});
