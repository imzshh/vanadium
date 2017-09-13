/**
 * Created by jianglei on 2016/4/20.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import LoadingControl from "LoadingControl";
import DimensionList from './DimensionList';
import { Tree, Input, Popover } from 'antd';
const TreeNode = Tree.TreeNode;

class FeatureTree extends Component {

    constructor(props) {
        super(props);
        const { pointId } = props;
        this.state = {
            searchValue: null,
            selectedKey: parseInt(pointId,10)
        };
    }

    render() {
        const { parts, partId, regionId, lang, loading } = this.props;
        const { searchValue, selectedKey } = this.state;
        
        const dimension = {};
        if(selectedKey){
            dimension[selectedKey] = true;
        }

        return (
            <div className="v-relative-container">
                <div className='v-feature-input'>
                    <Input id="largeInput" size="large" placeholder={lang.search}
                            onChange={this.handleSearchChanged.bind(this)}/>
                </div>
                <div className='v-feature-list'>
                    {
                        loading ? <LoadingControl isLoading={loading}/> :
                        <DimensionList selectedKeys={dimension} partId={partId} searchValue={searchValue} itemClassName="v-text-center"
                            onSelect={this.handleSelectDimension.bind(this)}/>
                    }
                </div>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const { pointId } = nextProps;
        if(pointId != this.props.pointId){
            this.setState({
                selectedKey: parseInt(pointId,10)
            }); 
        }
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value
        });
    }

    handleSelectDimension(keys,dimensionIds) {
        const dimensionId = dimensionIds[0];
        if(!dimensionId){
            return;
        }
        const {onCurrentNodeChanged} = this.props;
        onCurrentNodeChanged && onCurrentNodeChanged([`dimension_${dimensionId}`]);
    }
}

export default reduxUtility.connectComponent({
    component: FeatureTree,
    stateProps: [
        'parts',
        'lang'
    ],
    actionProps: [
    
    ]
});