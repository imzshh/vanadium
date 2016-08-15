/**
 * Created by benyue.liu on 2016/8/15.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Card,Tree,Icon} from 'antd';

import FixtureNav from '../components/FixtureNav';
import FixtureTree from '../components/FixtureTree';

class StationsIndexPage extends Component {

    constructor(props){
        super(props);
        this.stationNodeId = null;
        this.fixturesRequestFlag = true;
    }

    render(){

        return (
            <div>

            </div>
        )
    }

    componentWillMount(){
        const {fixtures, listFixturesRequest} = this.props;
        if (!fixtures || !fixtures.count()) {
            listFixturesRequest();
        }else{
            const {shopId} = this.props.params;
            this.loop(fixtures,shopId);
            if(this.stationNodeId){
                const url = `/shops/${shopId}/stations/${this.stationNodeId}`;
                this.context.router.push(url);
            }
        }
    }

    componentWillReceiveProps(nextProps){
        const {fixtures} = nextProps;
        if (!fixtures || !fixtures.count()) {
            this.props.listFixturesRequest();
        }else{
            const {shopId} = nextProps.params;
            this.loop(fixtures,shopId);
            if(this.stationNodeId){
                const url = `/shops/${shopId}/stations/${this.stationNodeId}`;
                this.context.router.push(url);
            }
        }
    }

    loop(fixtures,shopId){
        if (!fixtures || !fixtures.count()) {
            return null;
        }
        fixtures.map(fixture => {
            const subGroups = fixture.get('subGroups');
            let type = fixture.get('type');
            if(type == 'shop' && fixture.get('id') == shopId){
                this.getShopsChildrens(subGroups);
            }
            this.loop(subGroups,shopId);
        });
    };

    getShopsChildrens(array){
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
                this.getShopsChildrens(subGroups);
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
        'fixtures',
        'lang'
    ],
    actionProps: [
        'listFixturesRequest'
    ]
});