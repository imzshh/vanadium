/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as dimensionsApi from '../apis/dimensionsApi';
import {Button,Card,message} from 'antd';

import SelectPointsModal from '../components/SelectPointsModal';

class SelectDimensionControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false,
            dimensionName: null
        }
    }

    render(){
        const {lang} = this.props;
        const {modalVisible,dimensionName} = this.state;
        let btnTitle = dimensionName || lang.pointSelect;
        return (
            <div>
                <SelectPointsModal visible={modalVisible} onIsShowModal={this.handleHideModal.bind(this)}
                                   onSelect={this.handleGetSelectedPoint.bind(this)}/>
                <Button style={{position: 'relative'}} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getDimensionDetails();
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getDimensionDetails(){
        const {setError,value} = this.props;
        if(!value){
            return null;
        }
        dimensionsApi.detailsDimension(value).then(({response,body}) => {
            if(this.isMountedFlag){
                let dimensionName = '';
                if(body && body.dimension){
                    dimensionName = body.dimension.code || body.dimension.name;
                }
                this.setState({
                    dimensionName: dimensionName
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                setError && setError(err);
            }
        });
    }

    handleHideModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    handleGetSelectedPoint(values){
        const {onChange} = this.props;
        const {dimensionId,dimensionName} = values || {};
        this.setState({
            dimensionName: dimensionName
        });
        onChange && onChange(dimensionId);
    }
}

export default reduxUtility.connectComponent({
    component: SelectDimensionControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});