/**
 * Created by Administrator on 2016/6/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Menu, message} from 'antd';

import FeatureTree from '../components/FeatureTree'

class AllPointsPage extends Component {

    render(){
        const {lang,models} = this.props;
        const {shopId,partId,regionId,pointId} = this.props.params;
        let url = `/shops/${shopId}/parts/`;
        if(partId){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        url = url + 'allPoints/';
        if(pointId && !isNaN(parseInt(pointId))){
            url = url + `${pointId}/`;
        }
        let regions = null,features = null;
        if(models && partId && !isNaN(parseInt(partId))){
            let model = models.getById(partId);
            if(model){
                regions = model.get('regions');
                features = model.get('features');
            }
        }
        return (
            <div className='v-points-content'>
                <div className='v-points-left-nav'>
                    <div className='v-position-title'>
                        {lang.pointMessage}
                    </div>
                    <FeatureTree lang={lang}
                                 selectedRegionId={regionId}
                                 regions={regions}
                                 features={features}
                                 onCurrentNodeChanged={this.handleFeatureSelect.bind(this)}>
                    </FeatureTree>
                </div>
                <div className='v-points-chart-nav'>
                    <ul className='v-points-top-list'>
                        <li><Link to=''>{lang.overview}</Link></li>
                        <li><Link to={url + 'tendency'}>{lang.tendencyChart}</Link></li>
                        <li><Link to={url + 'controlChart'}>{lang.controlChart}</Link></li>
                        <li><Link to={url + 'histogram'}>{lang.histogramChart}</Link></li>
                    </ul>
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

    handleFeatureSelect(key){
        if(!key || !key.length){
            return;
        }
        let array = key[0].split("_");
        if(array[0] != "dimension"){
            return;
        }
        const {routes} = this.props;
        const {shopId,partId,regionId,pointId} = this.props.params;
        let url = `/shops/${shopId}/parts/`;
        if(partId){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        url = url + `allPoints/${array[1]}`;
        let path = '';
        if(pointId && isNaN(parseInt(pointId))){
            path = pointId;
        }
        if(routes[3]){
            path = routes[3].path;
        }
        url = url + `/` + path;
        this.context.router.push(url);
    }
}

AllPointsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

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
