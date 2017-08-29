/**
 * Created by Administrator on 2016/6/22.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Link} from 'react-router';
import {Menu} from 'antd';

import FeatureTree from '../components/FeatureTree'

class PointsDetailsPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false
        };
        this.navMenu = webtop.getPointsSubNav(props) || [];
    }


    render(){
        const { lang, routes, parts, appState } = this.props;
        const { pointId, partId } = this.props.params;
        const { isLoading } = this.state;
        let selectedKey = '';
        let url = `/parts/${partId}/points/`;
        if(pointId){
            url = url + `${pointId}/`;
        }
        if(routes.length == 4){
            selectedKey = routes[3].path;
        }
        
        const navList = webtop.getPointsSubNav({appState,parts,partId,url,lang}),menuItem = [];
        if(navList && navList.length){
            navList.forEach(item => {
                menuItem.push(<Menu.Item key={item.id}><Link to={item.url}>{item.name}</Link></Menu.Item>);
            });
        }
        const dimensionPageUrl = `/parts/${partId}/partSetting/monitoringManagement`;
        return (
            <div className='v-relative-container'>
                <div className='v-points-left-nav'>
                    <div className='v-position-title'>
                        <span className="v-dimension-title">{lang.pointMessage}</span>
                        <span className="v-link-dimension"><Link to={dimensionPageUrl}>{lang.managements}</Link></span>
                    </div>
                    <FeatureTree pointId={pointId} partId={partId} loading={isLoading}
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

    componentDidMount(){
        this.isMountedFlag = true;
        const { pointId } = this.props.params;
        const navNode = this.navMenu.find(item => item.id == pointId);
        pointId && !navNode && this.handleFeatureSelect(["dimension_" + pointId]);
        this.getDimensions(false);
    }

    componentDidUpdate(nextProps,nextState) {
        if(this.props.params.partId != nextProps.params.partId){
            this.getDimensions(true);
        }
        const { isLoading } = this.state;
        if(isLoading != nextState.isLoading && !isLoading){
            this.pushDimensionUrl();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getDimensions(isPush){
        const { parts, getModelDetailRequest } = this.props;
        const { partId } = this.props.params;
        const model = parts && partId && parts.getById(partId);
        if(model){
            const dimensions = model.get('dimensions');
            if(!dimensions){
                this.setState({
                    isLoading: true
                },() => {
                    getModelDetailRequest({modelId:partId},() => {
                        if(this.isMountedFlag){
                            this.setState({
                                isLoading: false
                            });
                        }
                    });
                });
            }else{
                isPush && this.pushDimensionUrl();
            }
        }
    }

    pushDimensionUrl(){
        const { parts } = this.props;
        const { partId, pointId } = this.props.params;
        const model = parts && partId && parts.getById(partId);
        if(!model){
            return;
        }
        const dimensions = model.get('dimensions');
        const regions = model.get('regions');
        let dimensionId = '';
        regions && regions.forEach(region => {
            const dimensionIds = region.get('dimensionIds');
            if(!dimensionId && dimensionIds){
                dimensionId = dimensionIds.find((id,index) => index == 0);
            }
        });
        
        if(!dimensionId){
            const dimension = dimensions && dimensions.find((item,index) => index == 0);
            dimensionId = dimension && dimension.get('id');
        }

        if(!dimensionId){
            this.context.router.push(`/parts/${partId}/points`);
            return;
        }

        const navNode = this.navMenu.find(item => item.id == pointId);
        if(navNode){
            let url = `/parts/${partId}/points/${dimensionId}/${navNode.id}`;
            this.context.router.push(url);
            return;
        }
        this.handleFeatureSelect(["dimension_" + dimensionId]);
    }

    handleFeatureSelect(key){
        if(!key || !key.length){
            return;
        }
        let array = key[0].split("_");
        if(array[0] != "dimension"){
            return;
        }
        const { appState, routes, parts, lang } = this.props;
        const { partId } = this.props.params;
        let url = `/parts/${partId}/points/${array[1]}/`;
        const navList = webtop.getPointsSubNav({appState,parts,partId,url,lang});
        if(routes.length == 3){
            if(navList && navList.length){
                url = navList[0].url;
            }
        }else if(routes.length == 4){
            url = url + `${routes[3].path}`;
        }
        this.context.router.push(url);
    }
}

PointsDetailsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PointsDetailsPage,
    stateProps: [
        'parts',
        'appState',
        'lang'
    ],
    actionProps: [
        'getModelDetailRequest'
    ]
});
