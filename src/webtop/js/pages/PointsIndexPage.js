/**
 * Created by benyue.liu on 2016/8/15.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';

import LoadingControl from 'LoadingControl';

class PointsIndexPage extends Component {

    render(){

        return (
            <div className="v-points-content">
                <LoadingControl isLoading={true}/>
            </div>
        )
    }

    componentWillMount(){
        const {getModelDetailRequest,params} = this.props;
        const {partId} = params;
        getModelDetailRequest({modelId:partId});
    }

    componentWillReceiveProps(nextProps){
        const {parts} = nextProps;
        const {partId} = nextProps.params;
        const model = parts && partId && parts.getById(partId);
        const dimensions = model && model.get('dimensions');
        if(partId != this.props.params.partId){
            this.getDimensionIdAndPushDimensionUrl(nextProps);
        }
        if(parts != this.props.parts){
            this.pushDimensionUrl(nextProps, dimensions);
        }
    }

    getDimensionIdAndPushDimensionUrl(nowProps){
        const {params,parts} = nowProps;
        const {partId} = params;
        if(partId){
            const model = parts.getById(partId);
            if(model){
                const dimensions = model.get('dimensions');
                if(!dimensions){
                    this.props.getModelDetailRequest({modelId: partId});
                }else{
                    this.pushDimensionUrl(nowProps, dimensions);
                }
            }
        }
    }

    pushDimensionUrl(props,dimensions){
        dimensions && dimensions.forEach((dimension,index) => {
            if(index == 0){
                const {partId,regionId} = props.params;
                const pointId = dimension.get('id');
                let path = `/parts/${partId}`;
                if(regionId){
                    path = path + `/regions/${regionId}`;
                }
                const url = path + `/points/${pointId}`;
                this.context.router.push(url);
            }
        });
    }
}

PointsIndexPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PointsIndexPage,
    stateProps: [
        'parts',
        'lang'
    ],
    actionProps: [
        'getModelDetailRequest'
    ]
});