/**
 * Created by benyue.liu on 2016/8/15.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Card,Tree,Icon} from 'antd';

class StationsIndexPage extends Component {

    constructor(props){
        super(props);
        this.stationNodeId = null;
        this.fixturesRequestFlag = true;
    }

    render(){
        const {stationGroups} = this.props;
        if(!stationGroups || !stationGroups.count()){
            return null;
        }
        return (
            <div>

            </div>
        )
    }

    componentWillMount(){
        const {stationGroups, listStationsRequest} = this.props;
        if (!stationGroups || !stationGroups.count()) {
            listStationsRequest();
        }else{
            const {shopId} = this.props.params;
            this.loop(stationGroups,shopId);
            if(this.stationNodeId){
                const url = `/shops/${shopId}/stations/${this.stationNodeId}`;
                this.context.router.push(url);
            }
        }
    }

    componentWillReceiveProps(nextProps){
        const {stationGroups} = nextProps;
        if (!stationGroups || !stationGroups.count()) {
            this.props.listStationsRequest();
        }else{
            const {shopId} = nextProps.params;
            this.loop(stationGroups,shopId);
            if(this.stationNodeId){
                const url = `/shops/${shopId}/stations/${this.stationNodeId}`;
                this.context.router.push(url);
            }
        }
    }

    loop(stationGroups,shopId){
        if (!stationGroups || !stationGroups.count()) {
            return null;
        }
        stationGroups.map(fixture => {
            const subGroups = fixture.get('subGroups');
            let type = fixture.get('type');
            if(type == 'shop' && fixture.get('id') == shopId){
                this.getShopChildren(subGroups);
            }
            this.loop(subGroups,shopId);
        });
    };

    getShopChildren(array){
        if(!array){
            return [];
        }
        array.forEach(item => {
            const subGroups = item.get('subGroups');
            let type = item.get('type');
            if(type == 'fixture'){
                return;
            }
            if(type == 'productStation' && !this.stationNodeId){
                this.stationNodeId = item.get('id');
            }
            if(subGroups && type != 'productStation'){
                this.getShopChildren(subGroups);
            }
        });
    }
}


StationsIndexPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: StationsIndexPage,
    stateProps: [
        'stationGroups',
        'lang'
    ],
    actionProps: [
        'listStationsRequest'
    ]
});