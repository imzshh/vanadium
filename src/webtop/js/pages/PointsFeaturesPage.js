/**
 * Created by Administrator on 2016-7-5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Link} from 'react-router';
import {Menu, message} from 'antd';

import FeatureTree from '../components/FeatureTree'

class PointsFeaturesPage extends Component {

    render(){
        const {pointId} = this.props.params;
        const {routes} = this.props;
        let model = this.getModel();
        if(!model){
            return null;
        }
        const regions = model.get('regions');
        const features = model.get('features');
        const keys = this.getPointsListData(regions,features);
        if(!keys.length){
            return null;
        }
        let path = 'tendency';
        if(routes[3]){
            path = routes[3].path;
        }
        let url = this.getPointsUrl();
        if(pointId && !isNaN(parseInt(pointId))){
            url = url + `${pointId}/` + path;
        }else{
            let id = (keys[0].split('_'))[1];
            url = url + `${id}/` + path;
        }
        this.context.router.push(url);
        return (
            <div className='v-points-content'>

            </div>
        )
    }

    componentWillMount(){
        const {partId} = this.props.params;
        if(partId && !isNaN(parseInt(partId))){
            this.props.getModelDetailRequest({modelId:partId});
        }
    }

    componentWillReceiveProps(nextProps) {
        const {partId} = nextProps.params;
        if (partId != this.props.params.partId) {
            nextProps.getModelDetailRequest({modelId:partId});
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

    getPointsListData(regions,features){
        const {regionId} = this.props.params;
        let selectedKeys = [];
        if (features) {
            if (regions) {
                regions.forEach(region => {
                    if (regionId && region.get('id') != regionId) {
                        return;
                    }
                    let dimensionIdsOfRegion = region.get('dimensionIds');
                    features.forEach(feature => {
                        let dimensions = feature.get('dimensions');
                        dimensions.forEach(dimension => {
                            if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                                return;
                            }
                            let key = 'dimension_' + dimension.get('id') + '_region_' + region.get('id');
                            selectedKeys.push(key);
                        });
                    });
                });
            }

            if (!regionId) {
                features.forEach(feature => {
                    let dimensions = feature.get('dimensions');
                    dimensions.forEach(dimension => {
                        let isInAnyRegion = false;
                        regions.forEach(region => {
                            let dimensionIdsOfRegion = region.get('dimensionIds');
                            if (dimensionIdsOfRegion.indexOf(dimension.get('id')) !== -1) {
                                isInAnyRegion = true;
                            }
                        });
                        if (isInAnyRegion) {
                            return;
                        }
                        let key = 'dimension_' + dimension.get('id') + '_no-region';
                        selectedKeys.push(key);
                    });
                });
            }
        }
        return selectedKeys;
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

PointsFeaturesPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PointsFeaturesPage,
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