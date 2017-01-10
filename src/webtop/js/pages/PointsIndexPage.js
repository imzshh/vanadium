/**
 * Created by benyue.liu on 2016/8/15.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu, message} from 'antd';

class PointsIndexPage extends Component {

    render(){

        return (
            <div>

            </div>
        )
    }

    componentWillMount(){
        const {getModelDetailRequest,params} = this.props;
        const {partId} = params;
        getModelDetailRequest({modelId:partId});
    }

    componentWillReceiveProps(nextProps){
        this.getDimensionIdAndPushDimensionUrl(nextProps);
    }

    getDimensionIdAndPushDimensionUrl(nowProps){
        const {params,models} = nowProps;
        const {partId} = params;
        if(partId){
            const model = models.getById(partId);
            if(model){
                const dimensions = model.get('dimensions');
                if(!dimensions){
                    this.props.getModelDetailRequest({modelId:partId});
                }else{
                    this.pushDimensionUrl(nowProps,dimensions);
                }
            }
        }
    }

    pushDimensionUrl(nowProps,dimensions){
        dimensions.forEach((dimension,index) => {
            if(index == 0){
                const {partId,regionId} = nowProps.params;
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
        'models',
        'dimensions',
        'lang'
    ],
    actionProps: [
        'getModelDetailRequest'
    ]
});